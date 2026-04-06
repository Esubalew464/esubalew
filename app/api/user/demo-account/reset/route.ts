import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

const DEMO_INITIAL_BALANCE = 10000

export async function POST() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // 1. Fetch the demo trading account
    const { data: accounts, error: fetchError } = await supabase
      .from('trading_accounts')
      .select('id')
      .eq('user_id', user.id)
      .eq('account_type', 'demo')

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 400 })
    }

    let accountId: string

    if (!accounts || accounts.length === 0) {
      // Create demo account if it doesn't exist yet
      const { data: newAccount, error: createError } = await supabase
        .from('trading_accounts')
        .insert({
          user_id: user.id,
          account_type: 'demo',
          balance: DEMO_INITIAL_BALANCE,
          initial_balance: DEMO_INITIAL_BALANCE,
          equity: DEMO_INITIAL_BALANCE,
          free_margin: DEMO_INITIAL_BALANCE,
        })
        .select('id')
        .single()

      if (createError || !newAccount) {
        return NextResponse.json({ error: createError?.message || 'Failed to create demo account' }, { status: 400 })
      }

      accountId = newAccount.id
    } else {
      accountId = accounts[0].id

      // 2. Reset demo account balance to initial $10,000
      const { error: updateError } = await supabase
        .from('trading_accounts')
        .update({
          balance: DEMO_INITIAL_BALANCE,
          initial_balance: DEMO_INITIAL_BALANCE,
          equity: DEMO_INITIAL_BALANCE,
          free_margin: DEMO_INITIAL_BALANCE,
          profit_loss: 0,
        })
        .eq('id', accountId)
        .eq('user_id', user.id)

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 400 })
      }
    }

    // 3. Delete all demo trades for this account (clear history)
    const { error: deleteError } = await supabase
      .from('trades')
      .delete()
      .eq('account_id', accountId)
      .eq('user_id', user.id)

    if (deleteError) {
      // Non-fatal: balance was reset; just report the partial failure
      return NextResponse.json({
        success: true,
        balance: DEMO_INITIAL_BALANCE,
        warning: 'Balance reset but trade history could not be cleared: ' + deleteError.message,
      })
    }

    return NextResponse.json({ success: true, balance: DEMO_INITIAL_BALANCE })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
