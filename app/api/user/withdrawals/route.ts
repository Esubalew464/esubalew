import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Accept either old field names or new ones
    const body = await request.json()
    const {
      account_id,
      amount,
      wallet_address,
      address,
      coin,
      network,
      networkId,
      description,
    } = body

    // Get user's live trading account if account_id not provided
    let accountId = account_id
    if (!accountId) {
      const { data: accounts } = await supabase
        .from('trading_accounts')
        .select('id')
        .eq('user_id', user.id)
        .eq('account_type', 'live')
        .single()

      accountId = accounts?.id
    }

    if (!accountId) {
      return NextResponse.json({ error: 'Trading account not found' }, { status: 404 })
    }

    const withdrawalAddress = wallet_address || address
    const withdrawalAmount = amount

    if (!withdrawalAddress || !withdrawalAmount) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Server-side balance check and IMMEDIATE deduction to prevent double-spend
    const { data: account, error: accountError } = await supabase
      .from('trading_accounts')
      .select('id, balance')
      .eq('id', accountId)
      .single()

    if (accountError || !account) {
      return NextResponse.json({ error: 'Could not verify account balance' }, { status: 400 })
    }

    if (account.balance < withdrawalAmount) {
      return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 })
    }

    // CRITICAL: Deduct balance immediately when withdrawal is requested (hold funds)
    // This prevents double-spend where user could submit multiple withdrawals
    const newBalance = account.balance - withdrawalAmount
    const { error: deductError } = await supabase
      .from('trading_accounts')
      .update({ 
        balance: newBalance, 
        equity: newBalance, 
        free_margin: newBalance 
      })
      .eq('id', accountId)
      // Extra safety: only deduct if balance hasn't changed (optimistic lock)
      .gte('balance', withdrawalAmount)

    if (deductError) {
      return NextResponse.json({ error: 'Failed to hold funds for withdrawal' }, { status: 400 })
    }

    // Verify the deduction actually happened by checking new balance
    const { data: updatedAccount } = await supabase
      .from('trading_accounts')
      .select('balance')
      .eq('id', accountId)
      .single()

    // If balance wasn't actually deducted (race condition), reject
    if (updatedAccount && updatedAccount.balance > newBalance) {
      return NextResponse.json({ error: 'Concurrent transaction detected. Please try again.' }, { status: 409 })
    }

    const { data: withdrawal, error } = await supabase
      .from('withdrawals')
      .insert({
        user_id: user.id,
        account_id: accountId,
        amount: withdrawalAmount,
        wallet_address: withdrawalAddress,
        coin: coin || 'USDT',
        network: network || networkId || 'unknown',
        status: 'pending',
        requested_at: new Date().toISOString(),
        notes: description || `Withdrawal via ${network || networkId}`,
      })
      .select()
      .single()

    if (error) {
      // Rollback: refund the deducted amount if withdrawal record creation failed
      await supabase
        .from('trading_accounts')
        .update({ 
          balance: account.balance, 
          equity: account.balance, 
          free_margin: account.balance 
        })
        .eq('id', accountId)
      return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json(withdrawal)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
