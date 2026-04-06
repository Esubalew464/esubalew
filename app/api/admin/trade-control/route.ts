import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { verifyAdminSession, adminUnauthorizedResponse } from '@/lib/admin-auth'

export async function POST(request: NextRequest) {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const body = await request.json()
    const { userId, mode } = body

    if (!userId || !['auto', 'win', 'lose'].includes(mode?.toLowerCase())) {
      return NextResponse.json({ error: 'Invalid request: userId and valid mode (auto/win/lose) required' }, { status: 400 })
    }

    const normalizedMode = mode.toLowerCase().trim() as 'auto' | 'win' | 'lose'
    const supabase = await createAdminClient()

    const { data, error } = await supabase
      .from('user_trade_control')
      .upsert(
        {
          user_id: userId,
          trade_mode: normalizedMode,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
      .select()

    if (error) {
      return NextResponse.json({ error: 'Failed to save trade control', details: error.message }, { status: 400 })
    }

    return NextResponse.json({ success: true, mode: normalizedMode, saved: data })
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify admin is authenticated
    if (!(await verifyAdminSession())) {
      return adminUnauthorizedResponse()
    }

    const userId = request.nextUrl.searchParams.get('userId')

    if (!userId) {
      return NextResponse.json({ error: 'userId required', mode: 'auto' }, { status: 400 })
    }

    const supabase = await createAdminClient()

    const { data, error } = await supabase
      .from('user_trade_control')
      .select('trade_mode')
      .eq('user_id', userId)
      .single()

    if (error && error.code !== 'PGRST116') {
      // Silently fall through to default 'auto' mode on unexpected errors
    }

    return NextResponse.json({ mode: data?.trade_mode || 'auto', found: !!data })
  } catch {
    return NextResponse.json({ mode: 'auto', error: 'Server error' }, { status: 500 })
  }
}
