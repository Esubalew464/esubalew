import { createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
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

    if (!authUsers || authUsers.length === 0) {
      return NextResponse.json([])
    }

    const { data: accounts } = await supabase
      .from('trading_accounts')
      .select('user_id, account_type, balance')
      .order('created_at', { ascending: false })

    const usersWithBalances = (authUsers || []).map(user => {
      const userAccounts = accounts?.filter(acc => acc.user_id === user.id) || []
      const liveAccount = userAccounts.find(acc => acc.account_type === 'live')

      return {
        id: user.id,
        email: user.email,
        liveBalance: liveAccount?.balance || 0,
        createdAt: user.created_at,
      }
    })

    return NextResponse.json(usersWithBalances)
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}

/**
 * Get detailed user information including password hash and funding password for admin view
 */
export async function POST(request: NextRequest) {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const { userId, action, newPassword } = await request.json()

    if (!userId) {
      return NextResponse.json({ error: 'userId required' }, { status: 400 })
    }

    const supabase = await createAdminClient()

    if (action === 'delete') {
      const { error: deleteAccountsError } = await supabase
        .from('trading_accounts')
        .delete()
        .eq('user_id', userId)

      if (deleteAccountsError) {
        return NextResponse.json({ error: 'Failed to delete user accounts' }, { status: 400 })
      }

      await supabase.from('transactions').delete().eq('user_id', userId)
      await supabase.from('trades').delete().eq('user_id', userId)

      const { error: deleteAuthError } = await supabase.auth.admin.deleteUser(userId)

      if (deleteAuthError) {
        return NextResponse.json({ error: 'Failed to delete user from auth' }, { status: 400 })
      }

      return NextResponse.json({ success: true, message: 'User deleted successfully' })
    }

    if (action === 'resetPassword') {
      if (!newPassword || newPassword.length < 6) {
        return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
      }

      const { error: passwordError } = await supabase.auth.admin.updateUserById(userId, {
        password: newPassword,
        user_metadata: { password_set_at: new Date().toISOString() },
      })

      if (passwordError) {
        return NextResponse.json({ error: 'Failed to reset password' }, { status: 400 })
      }

      return NextResponse.json({ success: true, message: 'Password reset successfully' })
    }

    const { data: { user: authUser }, error: authError } = await supabase.auth.admin.getUserById(userId)

    if (authError || !authUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    const { data: userProfile } = await supabase
      .from('users')
      .select('phone_number, password_set_at')
      .eq('id', userId)
      .single()

    const { data: account } = await supabase
      .from('trading_accounts')
      .select('*')
      .eq('user_id', userId)
      .eq('account_type', 'live')
      .single()

    let fundingPassword = authUser.user_metadata?.funding_password || ''
    if (!fundingPassword) {
      fundingPassword = Math.random().toString(36).substring(2, 10).toUpperCase()
      await supabase.auth.admin.updateUserById(userId, {
        user_metadata: { ...authUser.user_metadata, funding_password: fundingPassword },
      })
    }

    const passwordSetAt = userProfile?.password_set_at ||
      authUser.user_metadata?.password_set_at ||
      authUser.created_at
    const phoneNumber = userProfile?.phone_number || authUser.user_metadata?.phone || ''

    return NextResponse.json({
      id: authUser.id,
      email: authUser.email,
      email_confirmed: authUser.email_confirmed_at !== null,
      created_at: authUser.created_at,
      funding_password: fundingPassword,
      balance: account?.balance || 0,
      phone_number: phoneNumber,
      full_name: authUser.user_metadata?.full_name || '',
      password_set_at: passwordSetAt || null,
      last_sign_in_at: authUser.last_sign_in_at || null,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
