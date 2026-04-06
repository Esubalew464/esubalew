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

    const body = await request.json()
    const { tradeId, exitPrice } = body

    if (!tradeId) {
      return NextResponse.json({ error: 'tradeId is required' }, { status: 400 })
    }

    // ATOMIC: Close the trade ONLY if it's still pending (prevents race conditions)
    // This single query both validates and updates atomically
    const { data: closedTrade, error: closeError } = await supabase
      .from('trades')
      .update({
        status: 'closed',
        current_price: exitPrice,
        updated_at: new Date().toISOString(),
      })
      .eq('id', tradeId)
      .eq('user_id', user.id)
      .eq('status', 'pending') // Critical: only close if still pending
      .select('id, account_id, profit_loss')
      .maybeSingle()

    if (closeError) {
      return NextResponse.json({ error: closeError.message }, { status: 400 })
    }

    // If no trade was updated, it either doesn't exist or was already closed
    if (!closedTrade) {
      // Check if trade exists but is already closed
      const { data: existingTrade } = await supabase
        .from('trades')
        .select('status')
        .eq('id', tradeId)
        .eq('user_id', user.id)
        .single()

      if (existingTrade?.status === 'closed') {
        return NextResponse.json({ error: 'Trade is already closed' }, { status: 400 })
      }
      return NextResponse.json({ error: 'Trade not found' }, { status: 404 })
    }

    // Settle profit/loss to the trading account balance
    const profitLoss = closedTrade.profit_loss ?? 0
    if (profitLoss !== 0 && closedTrade.account_id) {
      const { data: account } = await supabase
        .from('trading_accounts')
        .select('balance')
        .eq('id', closedTrade.account_id)
        .single()

      if (account) {
        const newBalance = Math.max(0, account.balance + profitLoss)
        await supabase
          .from('trading_accounts')
          .update({ 
            balance: newBalance,
            equity: newBalance,
            free_margin: newBalance 
          })
          .eq('id', closedTrade.account_id)
      }
    }

    return NextResponse.json({ success: true, trade: closedTrade })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
