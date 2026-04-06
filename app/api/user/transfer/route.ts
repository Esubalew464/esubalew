import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { recipientEmail, amount, loginPassword, note } = await request.json()

    // --- Validate inputs ---
    if (!recipientEmail || !amount || !loginPassword) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 })
    }
    const transferAmount = parseFloat(amount)
    if (isNaN(transferAmount) || transferAmount <= 0) {
      return NextResponse.json({ error: 'Invalid transfer amount.' }, { status: 400 })
    }
    if (recipientEmail.toLowerCase() === user.email?.toLowerCase()) {
      return NextResponse.json({ error: 'You cannot transfer to your own account.' }, { status: 400 })
    }

    // --- Verify login password using admin client (doesn't affect user session) ---
    const adminClient = await createAdminClient()
    const { error: verifyError } = await adminClient.auth.signInWithPassword({
      email: user.email!,
      password: loginPassword,
    })
    if (verifyError) {
      return NextResponse.json({ error: 'Incorrect login password.' }, { status: 401 })
    }

    // Use admin client for cross-user operations (bypasses RLS)
    const service = adminClient

    // --- Get sender live balance ---
    const { data: senderAccounts, error: senderErr } = await service
      .from('trading_accounts')
      .select('id, balance')
      .eq('user_id', user.id)
      .eq('account_type', 'live')
      .maybeSingle()

    if (senderErr || !senderAccounts) {
      return NextResponse.json({ error: 'Could not load your account.' }, { status: 400 })
    }
    if (senderAccounts.balance < transferAmount) {
      return NextResponse.json({ error: 'Insufficient balance.' }, { status: 400 })
    }

    // --- Find recipient by email ---
    const { data: recipientUser, error: recipientErr } = await service
      .from('users')
      .select('id')
      .eq('email', recipientEmail.toLowerCase().trim())
      .maybeSingle()

    if (recipientErr || !recipientUser) {
      return NextResponse.json({ error: 'No user found with that email address on this platform.' }, { status: 404 })
    }

    // --- Get or create recipient live account ---
    let recipientAccount = null
    const { data: recipientAccounts, error: recAccErr } = await service
      .from('trading_accounts')
      .select('id, balance')
      .eq('user_id', recipientUser.id)
      .eq('account_type', 'live')
      .maybeSingle()

    if (recAccErr || !recipientAccounts) {
      // Create recipient account if missing
      const { data: newAcc, error: createErr } = await service
        .from('trading_accounts')
        .insert({
          user_id: recipientUser.id,
          account_type: 'live',
          balance: 0,
          initial_balance: 0,
          equity: 0,
          free_margin: 0,
        })
        .select('id, balance')
        .single()
      if (createErr || !newAcc) {
        return NextResponse.json({ error: 'Could not load recipient account.' }, { status: 400 })
      }
      recipientAccount = newAcc
    } else {
      recipientAccount = recipientAccounts
    }

    // --- Perform the transfer with optimistic locking for atomicity ---
    const newSenderBalance = senderAccounts.balance - transferAmount
    const newRecipientBalance = recipientAccount.balance + transferAmount

    // Step 1: Deduct from sender with optimistic lock (only if balance hasn't changed)
    const { data: deductResult, error: deductErr } = await service
      .from('trading_accounts')
      .update({ balance: newSenderBalance, equity: newSenderBalance, free_margin: newSenderBalance })
      .eq('id', senderAccounts.id)
      .eq('balance', senderAccounts.balance) // Optimistic lock: ensure balance hasn't changed
      .select('id')
      .maybeSingle()

    if (deductErr || !deductResult) {
      return NextResponse.json({ 
        error: 'Transfer failed: balance changed during transfer. Please try again.' 
      }, { status: 409 })
    }

    // Step 2: Credit to recipient with optimistic lock
    const { data: creditResult, error: creditErr } = await service
      .from('trading_accounts')
      .update({ balance: newRecipientBalance, equity: newRecipientBalance, free_margin: newRecipientBalance })
      .eq('id', recipientAccount.id)
      .eq('balance', recipientAccount.balance) // Optimistic lock
      .select('id')
      .maybeSingle()

    if (creditErr || !creditResult) {
      // Rollback sender deduction - must succeed since we just deducted
      await service
        .from('trading_accounts')
        .update({ balance: senderAccounts.balance, equity: senderAccounts.balance, free_margin: senderAccounts.balance })
        .eq('id', senderAccounts.id)
      return NextResponse.json({ 
        error: 'Transfer failed: recipient account changed during transfer. Please try again.' 
      }, { status: 409 })
    }

    // --- Log transactions for both sides ---
    const now = new Date().toISOString()
    const sharedRefId = crypto.randomUUID()

    await service.from('transactions').insert([
      {
        user_id: user.id,
        account_id: senderAccounts.id,
        type: 'transfer_out',
        amount: transferAmount,
        status: 'completed',
        description: `Transfer sent to ${recipientEmail.trim()}${note ? ': ' + note : ''}`,
        method: 'Internal Transfer',
        currency: 'USD',
        reference_id: sharedRefId,
        created_at: now,
      },
      {
        user_id: recipientUser.id,
        account_id: recipientAccount.id,
        type: 'transfer_in',
        amount: transferAmount,
        status: 'completed',
        description: `Transfer received from ${user.email}${note ? ': ' + note : ''}`,
        method: 'Internal Transfer',
        currency: 'USD',
        reference_id: sharedRefId,
        created_at: now,
      },
    ])

    return NextResponse.json({
      success: true,
      referenceId: sharedRefId,
      newBalance: newSenderBalance,
    })
  } catch (err) {
    console.error('[transfer] unexpected error:', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
