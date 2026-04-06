import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { verifyAdminSession, adminUnauthorizedResponse } from '@/lib/admin-auth'

export async function GET() {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const supabase = await createAdminClient()

    const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers()

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    const { data: accounts, error: accountsError } = await supabase
      .from('trading_accounts')
      .select('user_id, balance, account_type')

    if (accountsError) {
      const totalUsers = authUsers?.length || 0
      const recentUsers = (authUsers || [])
        .slice(0, 5)
        .map(user => ({
          email: user.email || 'Unknown',
          liveBalance: 0,
          createdAt: user.created_at,
        }))

      return NextResponse.json({
        totalUsers,
        totalLiveBalance: 0,
        recentUsers,
      })
    }

    const totalLiveBalance = (accounts || [])
      .filter(acc => acc.account_type === 'live')
      .reduce((sum, account) => sum + (account.balance || 0), 0)

    const totalUsers = authUsers?.length || 0

    const recentUsers = (authUsers || [])
      .slice(0, 5)
      .map(user => {
        const userAccounts = (accounts || []).filter(acc => acc.user_id === user.id)
        const liveAccount = userAccounts.find(acc => acc.account_type === 'live')
        return {
          email: user.email || 'Unknown',
          liveBalance: liveAccount?.balance || 0,
          createdAt: user.created_at,
        }
      })

    return NextResponse.json({
      totalUsers,
      totalLiveBalance,
      recentUsers,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
