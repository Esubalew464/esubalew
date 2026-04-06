import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: accounts, error: fetchError } = await supabase
      .from('trading_accounts')
      .select()
      .eq('user_id', user.id)
      .eq('account_type', 'demo')

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 400 })
    }

    if (!accounts || accounts.length === 0) {
      const { data: newAccount, error: createError } = await supabase
        .from('trading_accounts')
        .insert({
          user_id: user.id,
          account_type: 'demo',
          balance: 10000,
          initial_balance: 10000,
          equity: 10000,
          free_margin: 10000,
        })
        .select()

      if (createError) {
        return NextResponse.json({ error: createError.message }, { status: 400 })
      }

      return NextResponse.json(newAccount[0] || newAccount)
    }

    return NextResponse.json(accounts[0] || accounts)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { balance } = body

    if (balance === undefined || balance < 0) {
      return NextResponse.json({ error: 'Invalid balance value' }, { status: 400 })
    }

    const { data: accounts, error: fetchError } = await supabase
      .from('trading_accounts')
      .select()
      .eq('user_id', user.id)
      .eq('account_type', 'demo')

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 400 })
    }

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({ error: 'Demo account not found' }, { status: 404 })
    }

    const account = accounts[0]

    const { data: updated, error: updateError } = await supabase
      .from('trading_accounts')
      .update({ balance, equity: balance, free_margin: balance })
      .eq('id', account.id)
      .eq('user_id', user.id)
      .select()

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 })
    }

    return NextResponse.json(updated[0] || updated)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { operation } = body

    if (operation === 'reset') {
      const { data: accounts, error: fetchError } = await supabase
        .from('trading_accounts')
        .select()
        .eq('user_id', user.id)
        .eq('account_type', 'demo')

      if (fetchError) {
        return NextResponse.json({ error: fetchError.message }, { status: 400 })
      }

      if (!accounts || accounts.length === 0) {
        return NextResponse.json({ error: 'Demo account not found' }, { status: 404 })
      }

      const account = accounts[0]

      const { data: updated, error: updateError } = await supabase
        .from('trading_accounts')
        .update({
          balance: account.initial_balance,
          equity: account.initial_balance,
          free_margin: account.initial_balance,
        })
        .eq('id', account.id)
        .eq('user_id', user.id)
        .select()

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 400 })
      }

      return NextResponse.json(updated[0] || updated)
    }

    return NextResponse.json({ error: 'Invalid operation' }, { status: 400 })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
