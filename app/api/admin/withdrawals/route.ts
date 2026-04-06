import { createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { verifyAdminSession, adminUnauthorizedResponse } from '@/lib/admin-auth'

export async function GET() {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const adminSupabase = await createAdminClient()

    // Fetch withdrawals ordered by requested_at (the actual timestamp column in the schema)
    const { data: withdrawals, error: fetchError } = await adminSupabase
      .from('withdrawals')
      .select(`
        *,
        users (
          email,
          username
        )
      `)
      .order('requested_at', { ascending: false })

    if (fetchError) {
      // Fallback: fetch without join if the join fails
      const { data: plainWithdrawals, error: plainError } = await adminSupabase
        .from('withdrawals')
        .select('*')
        .order('requested_at', { ascending: false })

      if (plainError) {
        return NextResponse.json({ error: plainError.message }, { status: 400 })
      }

      // Enrich with user info by fetching users table separately
      const userIds = [...new Set((plainWithdrawals || []).map((w: any) => w.user_id))]
      let userMap: Record<string, { email: string; username: string }> = {}

      if (userIds.length > 0) {
        const { data: users } = await adminSupabase
          .from('users')
          .select('id, email, username')
          .in('id', userIds)

        if (users) {
          users.forEach((u: any) => {
            userMap[u.id] = { email: u.email || 'N/A', username: u.username || 'Unknown' }
          })
        }
      }

      const enriched = (plainWithdrawals || []).map((w: any) => ({
        ...w,
        created_at: w.created_at || w.requested_at,
        userEmail: userMap[w.user_id]?.email || 'N/A',
        userName: userMap[w.user_id]?.username || 'Unknown',
      }))

      return NextResponse.json(enriched)
    }

    const enrichedWithdrawals = (withdrawals || []).map((w: any) => {
      const user = w.users
      return {
        ...w,
        users: undefined,
        created_at: w.created_at || w.requested_at,
        userEmail: user?.email || 'N/A',
        userName: user?.username || user?.email?.split('@')[0] || 'Unknown',
      }
    })

    return NextResponse.json(enrichedWithdrawals)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const adminSupabase = await createAdminClient()
    const { withdrawalId, status } = await request.json()

    if (!withdrawalId || !status) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const { data: existingWithdrawal, error: fetchError } = await adminSupabase
      .from('withdrawals')
      .select('*')
      .eq('id', withdrawalId)
      .maybeSingle()

    if (fetchError) {
      return NextResponse.json({ error: `Fetch error: ${fetchError.message}` }, { status: 400 })
    }

    if (!existingWithdrawal) {
      return NextResponse.json({ error: 'Withdrawal not found' }, { status: 404 })
    }

    const { data: updates, error: updateError } = await adminSupabase
      .from('withdrawals')
      .update({ status, processed_at: new Date().toISOString() })
      .eq('id', withdrawalId)
      .select()

    if (updateError) {
      return NextResponse.json({ error: `Update error: ${updateError.message}` }, { status: 400 })
    }

    const withdrawal = updates?.[0]
    if (!withdrawal) {
      return NextResponse.json({ error: 'Failed to update withdrawal' }, { status: 400 })
    }

    if (status === 'approved') {
      // Balance was already deducted when withdrawal was requested (held funds)
      // Just record the completed transaction
      await adminSupabase.from('transactions').insert({
        user_id: withdrawal.user_id,
        account_id: withdrawal.account_id,
        type: 'withdrawal',
        amount: withdrawal.amount,
        status: 'completed',
        method: withdrawal.network || 'crypto',
        currency: 'USD',
        description: `Withdrawal approved: ${withdrawal.amount} ${withdrawal.coin || 'USDT'} to ${withdrawal.wallet_address} (${withdrawal.network || 'Unknown Network'})`,
        reference_id: withdrawal.id,
        created_at: new Date().toISOString(),
      })
    }

    if (status === 'rejected') {
      // REFUND: Balance was deducted when withdrawal was requested, so we must refund it
      const { data: account, error: accountError } = await adminSupabase
        .from('trading_accounts')
        .select('id, balance')
        .eq('id', withdrawal.account_id)
        .maybeSingle()

      if (account && !accountError) {
        const refundedBalance = account.balance + withdrawal.amount
        await adminSupabase
          .from('trading_accounts')
          .update({ 
            balance: refundedBalance, 
            equity: refundedBalance, 
            free_margin: refundedBalance 
          })
          .eq('id', withdrawal.account_id)
      }

      // Insert rejection record so it appears in the user's transaction history
      await adminSupabase.from('transactions').insert({
        user_id: withdrawal.user_id,
        account_id: withdrawal.account_id,
        type: 'withdrawal',
        amount: withdrawal.amount,
        status: 'failed',
        method: withdrawal.network || 'crypto',
        currency: 'USD',
        description: `Withdrawal rejected (funds refunded): ${withdrawal.amount} ${withdrawal.coin || 'USDT'}`,
        reference_id: withdrawal.id,
        created_at: new Date().toISOString(),
      })
    }

    return NextResponse.json({
      success: true,
      withdrawal,
      message: `Withdrawal ${status} successfully`,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
