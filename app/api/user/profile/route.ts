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

    return NextResponse.json({
      id: user.id,
      email: user.email,
      full_name: user.user_metadata?.full_name || '',
      phone: user.user_metadata?.phone || '',
      avatar_url: user.user_metadata?.avatar_url || '',
    })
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
    const { full_name, phone } = body

    const { data: updatedUser, error: updateError } = await supabase.auth.updateUser({
      data: { full_name, phone },
    })

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 400 })
    }

    const syncData: any = {}
    if (phone) syncData.phone_number = phone
    if (full_name) syncData.full_name = full_name
    if (!user.user_metadata?.password_set_at) {
      syncData.password_set_at = new Date().toISOString()
    }

    if (Object.keys(syncData).length > 0) {
      await supabase.from('users').update(syncData).eq('id', user.id)
      // non-critical — continue even if sync fails
    }

    return NextResponse.json({
      id: updatedUser.user?.id,
      email: updatedUser.user?.email,
      full_name,
      phone,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
