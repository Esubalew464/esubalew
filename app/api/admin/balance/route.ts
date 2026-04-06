import { createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession, adminUnauthorizedResponse } from '@/lib/admin-auth'

// This endpoint allows updating a user's trading account balance
// It's called by admin functions to persist balance changes to the database
export async function PATCH(request: NextRequest) {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const supabase = await createAdminClient()
    const body = await request.json()
    const { userId, amount, operation } = body

    if (!userId || amount === undefined || !operation) {
      return NextResponse.json(
        { error: 'Missing required fields: userId, amount, operation' },
        { status: 400 }
      )
    }

    if (!['add', 'subtract', 'set'].includes(operation)) {
      return NextResponse.json(
        { error: 'Invalid operation. Must be: add, subtract, or set' },
        { status: 400 }
      )
    }

    if (amount < 0) {
      return NextResponse.json(
        { error: 'Amount cannot be negative' },
        { status: 400 }
      )
    }

    // Get the user's live trading account
    const { data: accounts, error: fetchError } = await supabase
      .from('trading_accounts')
      .select()
      .eq('user_id', userId)
      .eq('account_type', 'live')

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 400 })
    }

    let account = accounts?.[0]

    if (!account) {
      // Verify user exists in auth before creating account
      const { data: { user: authUser }, error: authError } = await supabase.auth.admin.getUserById(userId)

      if (authError || !authUser) {
        return NextResponse.json(
          { error: 'This user does not have a valid Supabase auth account. Cannot create trading account without proper authentication.' },
          { status: 404 }
        )
      }

      // Ensure user exists in public.users table
      const { data: publicUser } = await supabase
        .from('users')
        .select('id')
        .eq('id', userId)
        .single()

      if (!publicUser) {
        const { error: createUserError } = await supabase
          .from('users')
          .insert({
            id: userId,
            username: authUser.email || `user_${userId.slice(0, 8)}`,
            fund_password: 'temp_password',
          })
          .select()

        if (createUserError) {
          // Non-fatal — may already exist with different username
        }
      }

      const initialBalance = operation === 'set' ? amount : operation === 'add' ? amount : 0

      const { data: newAccount, error: createError } = await supabase
        .from('trading_accounts')
        .insert({
          user_id: userId,
          account_type: 'live',
          balance: initialBalance,
          initial_balance: initialBalance,
          equity: initialBalance,
          free_margin: initialBalance,
        })
        .select()
        .single()

      if (createError) {
        return NextResponse.json({
          error: createError.message,
          hint: 'The user_id must exist in public.users table (which references auth.users)',
          code: createError.code,
        }, { status: 400 })
      }

      // Create transaction record for the account initialization
      try {
        await supabase.from('transactions').insert({
          user_id: userId,
          account_id: newAccount?.id,
          type: 'deposit',
          amount: initialBalance,
          status: 'completed',
          method: 'crypto',
          currency: 'USD',
          description: `${initialBalance} USDT`,
        })
      } catch { /* non-fatal */ }

      return NextResponse.json(newAccount)
    }

    // Update the account balance based on operation
    let newBalance = account.balance

    if (operation === 'add') {
      newBalance = account.balance + amount
    } else if (operation === 'subtract') {
      newBalance = Math.max(0, account.balance - amount)
    } else if (operation === 'set') {
      newBalance = Math.max(0, amount)
    }

    newBalance = Math.max(0, newBalance)

    const { data: updatedAccount, error: updateError } = await supabase
      .from('trading_accounts')
      .update({
        balance: newBalance,
        equity: newBalance,
        free_margin: newBalance,
      })
      .eq('id', account.id)
      .eq('user_id', userId)
      .select()
      .single()

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 })
    }

    // Create transaction record for the balance change
    try {
      const transactionType = operation === 'subtract' ? 'withdrawal' : 'deposit'
      await supabase.from('transactions').insert({
        user_id: userId,
        account_id: account?.id || updatedAccount?.id,
        type: transactionType,
        amount: amount,
        status: 'completed',
        method: 'crypto',
        currency: 'USD',
        description: `${amount} USDT`,
      })
    } catch { /* non-fatal */ }

    return NextResponse.json(updatedAccount)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
