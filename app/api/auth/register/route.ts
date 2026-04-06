import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'
import bcrypt from 'bcryptjs'

/**
 * POST /api/auth/register
 * Handles user registration
 */
export async function POST(request: NextRequest) {
  try {
    const { email, password, firstName, lastName, phone } = await request.json()

    if (!email || !password || !firstName || !lastName || !phone) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    const adminClient = await createAdminClient()

    const fullName = `${firstName} ${lastName}`
    const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, phone },
    })

    if (authError) {
      return NextResponse.json({ error: authError.message }, { status: 400 })
    }

    if (!authData.user) {
      return NextResponse.json({ error: 'User creation failed' }, { status: 500 })
    }

    const userId = authData.user.id
    const username = email.split('@')[0] + '_' + Math.random().toString(36).substring(7)
    // Generate a random fund password and hash it securely
    const fundPasswordPlain = Math.random().toString(36).substring(2, 10).toUpperCase()
    const fundPasswordHash = await bcrypt.hash(fundPasswordPlain, 12)

    const { error: dbError } = await adminClient
      .from('users')
      .upsert(
        { id: userId, username, fund_password: fundPasswordHash, email, phone },
        { onConflict: 'id' }
      )

    if (dbError) {
      await adminClient.auth.admin.deleteUser(userId)
      return NextResponse.json(
        { error: 'Failed to create user profile: ' + dbError.message },
        { status: 500 }
      )
    }

    await adminClient.from('trading_accounts').insert([
      {
        user_id: userId,
        account_type: 'demo',
        balance: 10000,
        initial_balance: 10000,
        equity: 10000,
        margin_used: 0,
        free_margin: 10000,
        profit_loss: 0,
      },
      {
        user_id: userId,
        account_type: 'live',
        balance: 0,
        initial_balance: 0,
        equity: 0,
        margin_used: 0,
        free_margin: 0,
        profit_loss: 0,
      },
    ])
    // Non-critical: user was created even if account creation fails

    return NextResponse.json({
      success: true,
      user: { id: userId, email: authData.user.email },
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
