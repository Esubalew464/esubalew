import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const accountType = request.nextUrl.searchParams.get('type') || 'live'

    const { data: accounts, error: accountError } = await supabase
      .from('trading_accounts')
      .select('id')
      .eq('user_id', user.id)
      .eq('account_type', accountType)

    if (accountError || !accounts || accounts.length === 0) {
      return NextResponse.json([])
    }

    const accountId = accounts[0].id

    const { data: trades, error: fetchError } = await supabase
      .from('trades')
      .select()
      .eq('account_id', accountId)
      .order('created_at', { ascending: false })

    if (fetchError) {
      return NextResponse.json({ error: fetchError.message }, { status: 400 })
    }

    // Transform trades to match UI format
    const transformedTrades = (trades || []).map((trade: any) => {
      const durationSec = Math.floor((new Date(trade.exit_time).getTime() - new Date(trade.entry_time).getTime()) / 1000);
      const isCompleted = new Date() >= new Date(trade.exit_time);
      
      // profit_loss in DB:
      //   win  → positive (amount * profitPct)
      //   loss → negative (-amount, i.e. full stake)
      let result = 'pending';
      if (isCompleted || trade.status === 'closed') {
        result = (trade.profit_loss !== null && Number(trade.profit_loss) > 0) ? 'win' : 'loss';
      }

      // Display profit: win = positive profit earned; loss = negative full stake
      const displayProfit = trade.profit_loss !== null ? Number(trade.profit_loss) : 0;
      
      return {
        id: trade.id,
        pair: trade.symbol,
        market: trade.market || 'Crypto',
        direction: trade.type === 'buy' ? 'up' : 'down',
        amount: trade.quantity,
        entry_price: trade.entry_price,
        exit_price: trade.current_price,
        result: result,
        profit: displayProfit,
        duration: durationSec,
        status: isCompleted ? 'closed' : trade.status,
        created_at: trade.created_at,
      };
    })

    return NextResponse.json(transformedTrades)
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
    const { pair, market, direction, amount, duration, entryPrice, exitPrice, accountType } = body

    // First, get the trading account
    const { data: accounts, error: accountError } = await supabase
      .from('trading_accounts')
      .select('id, balance')
      .eq('user_id', user.id)
      .eq('account_type', accountType)

    if (accountError) {
      return NextResponse.json({ error: accountError.message }, { status: 400 })
    }

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({ error: 'Trading account not found' }, { status: 400 })
    }

    const accountId = accounts[0].id
    const currentBalance = accounts[0].balance || 0

    // Validate sufficient balance for trade amount
    if (amount > currentBalance) {
      return NextResponse.json({ error: 'Insufficient balance for this trade' }, { status: 400 })
    }

    // Calculate exit_time and determine profit percentage based on duration
    const entryTime = new Date()
    const exitTime = new Date(entryTime.getTime() + duration * 1000)

    // Profit percentages based on duration - MUST match TRADE_TIERS in trade/page.tsx
    // 30s: 7.5%, 60s: 11.5%, 120s: 15%, 180s: 18%, MEGA (360s+): 24%
    const getProfitPercentage = (durationSeconds: number): number => {
      if (durationSeconds <= 30) return 0.075;   // 7.5%  for 30s
      if (durationSeconds <= 60) return 0.115;   // 11.5% for 60s
      if (durationSeconds <= 120) return 0.15;   // 15%   for 120s
      if (durationSeconds <= 180) return 0.18;   // 18%   for 180s
      return 0.24;                                // 24%   for MEGA (>180s)
    }

    const profitPercentage = getProfitPercentage(duration)

    // Determine trade result based on admin trade control mode
    // Trade control applies to BOTH live and demo accounts
    let tradeMode = 'auto'

    try {
      const adminClient = await createAdminClient()
      const { data: controlData, error: controlError } = await adminClient
        .from('user_trade_control')
        .select('trade_mode')
        .eq('user_id', user.id)
        .single()

      if (controlData && !controlError) {
        tradeMode = controlData.trade_mode || 'auto'
      }
    } catch {
      tradeMode = 'auto'
    }

    const normalizedMode = String(tradeMode).toLowerCase().trim()

    let calculatedResult: 'win' | 'loss'
    if (normalizedMode === 'win') {
      calculatedResult = 'win'
    } else if (normalizedMode === 'lose') {
      calculatedResult = 'loss'
    } else {
      calculatedResult = Math.random() < 0.5 ? 'win' : 'loss'
    }

    // profit_loss stored in DB = net change to balance when trade settles:
    //   win  → +amount * profitPercentage  (balance increases by profit only)
    //   loss → -amount * profitPercentage  (balance decreases by the same profit %)
    // Balance is NOT touched at placement — it is only adjusted at completion.
    const profitLossAmount = calculatedResult === 'win'
      ? amount * profitPercentage
      : -(amount * profitPercentage)

    const { data: newTrade, error: insertError } = await supabase
      .from('trades')
      .insert({
        user_id: user.id,
        account_id: accountId,
        symbol: pair,
        type: direction === 'up' ? 'buy' : 'sell',
        entry_price: entryPrice,
        current_price: exitPrice,
        quantity: amount,
        entry_time: entryTime.toISOString(),
        exit_time: exitTime.toISOString(),
        profit_loss: profitLossAmount,
        status: 'pending',
      })
      .select()
      .single()

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 400 })
    }

    // profit shown in UI = same as stored profit_loss
    const transformedTrade = {
      id: newTrade.id,
      pair: newTrade.symbol,
      market,
      direction: newTrade.type === 'buy' ? 'up' : 'down',
      amount: newTrade.quantity,
      duration,
      entry_price: newTrade.entry_price,
      exit_price: newTrade.current_price,
      result: calculatedResult,
      profit: profitLossAmount,
      account_type: accountType,
      status: 'pending',
      created_at: newTrade.created_at,
    }

    return NextResponse.json(transformedTrade)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Get all trades for this user - including both pending and closed
    const { data: trades, error: tradesError } = await supabase
      .from('trades')
      .select('id, account_id, profit_loss, status, exit_time, payout, updated_at')
      .eq('user_id', user.id)

    if (tradesError) {
      return NextResponse.json({ error: tradesError.message }, { status: 400 })
    }

    // Get all accounts for this user
    const { data: accounts, error: accountsError } = await supabase
      .from('trading_accounts')
      .select('id, balance, initial_balance, profit_loss, last_balance_update')
      .eq('user_id', user.id)

    if (accountsError) {
      return NextResponse.json({ error: accountsError.message }, { status: 400 })
    }

    if (!accounts || accounts.length === 0) {
      return NextResponse.json({ error: 'No trading accounts found' }, { status: 400 })
    }

    // Update each account's balance with profits from completed-but-unsettled trades
    // Process trades one at a time with atomic status update to prevent race conditions
    for (const account of accounts) {
      const now = new Date()
      const accountTrades = trades?.filter((t: any) => t.account_id === account.id) || []

      // Find trades that are pending and whose exit_time has passed
      const pendingCompleted = accountTrades.filter((trade: any) =>
        trade.status === 'pending' &&
        new Date(trade.exit_time) <= now
      )

      if (pendingCompleted.length === 0) continue

      // Process each trade individually with atomic check-and-update
      for (const trade of pendingCompleted) {
        const nowIso = new Date().toISOString()
        
        // ATOMIC: Update trade status ONLY if it's still pending
        // This prevents double-settlement in race conditions
        const { data: updatedTrade, error: tradeUpdateError } = await supabase
          .from('trades')
          .update({ status: 'closed', updated_at: nowIso })
          .eq('id', trade.id)
          .eq('status', 'pending') // Critical: only update if still pending
          .select('id, profit_loss')
          .maybeSingle()

        // If no row was updated, another process already settled this trade
        if (tradeUpdateError || !updatedTrade) {
          continue // Skip - already processed
        }

        // Now safely update the balance - we have exclusive ownership of this trade
        const profitLoss = updatedTrade.profit_loss || 0
        
        // Re-fetch current account balance to ensure we have latest
        const { data: currentAccount } = await supabase
          .from('trading_accounts')
          .select('balance, profit_loss')
          .eq('id', account.id)
          .single()

        if (currentAccount) {
          const newBalance = Math.max(0, currentAccount.balance + profitLoss)
          const newProfitLoss = (currentAccount.profit_loss || 0) + profitLoss

          await supabase
            .from('trading_accounts')
            .update({
              balance: newBalance,
              equity: newBalance,
              free_margin: newBalance,
              profit_loss: newProfitLoss,
              last_balance_update: nowIso,
            })
            .eq('id', account.id)
        }
      }
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
