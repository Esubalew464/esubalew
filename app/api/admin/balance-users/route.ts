import { createAdminClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'
import { verifyAdminSession, adminUnauthorizedResponse } from '@/lib/admin-auth'

/**
 * Get all trading accounts with verified auth users.
 * Only returns accounts where the user actually exists in auth.users.
 */
export async function GET() {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const supabase = await createAdminClient()

    const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers()

    if (authError || !authUsers) {
      return NextResponse.json({ error: 'Failed to fetch users' }, { status: 400 })
    }

    const { data: accounts, error: accountsError } = await supabase
      .from('trading_accounts')
      .select('user_id, account_type, balance')
      .eq('account_type', 'live')

    if (accountsError) {
      return NextResponse.json({ error: accountsError.message }, { status: 400 })
    }

    const usersMap = new Map()

    authUsers.forEach(authUser => {
      const userAccount = accounts?.find(acc => acc.user_id === authUser.id)
      usersMap.set(authUser.id, {
        id: authUser.id,
        email: authUser.email || '',
        liveBalance: userAccount?.balance || 0,
        createdAt: authUser.created_at,
        hasAccount: !!userAccount,
      })
    })

    return NextResponse.json(Array.from(usersMap.values()))
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
