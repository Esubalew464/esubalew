import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const adminClient = await createAdminClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { code } = await request.json()
    const codeStr = String(code).trim()

    if (!codeStr || codeStr.length !== 6 || !/^\d{6}$/.test(codeStr)) {
      return NextResponse.json({ error: 'Invalid code format' }, { status: 400 })
    }

    const { data: codeData, error: selectError } = await adminClient
      .from('two_factor_codes')
      .select('*')
      .eq('user_id', user.id)
      .eq('code', codeStr)
      .eq('used', false)
      .gt('expires_at', new Date().toISOString())
      .single()

    if (selectError || !codeData) {
      return NextResponse.json({ error: 'Invalid or expired code' }, { status: 400 })
    }

    const { error: updateCodeError } = await adminClient
      .from('two_factor_codes')
      .update({
        used: true,
        used_at: new Date().toISOString(),
      })
      .eq('id', codeData.id)

    if (updateCodeError) {
      return NextResponse.json({ error: 'Verification failed' }, { status: 500 })
    }

    const { data: twoFaData } = await adminClient
      .from('two_factor_auth')
      .select('*')
      .eq('user_id', user.id)
      .single()

    if (twoFaData) {
      const { error: updateError } = await adminClient
        .from('two_factor_auth')
        .update({
          is_enabled: true,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', user.id)

      if (updateError) {
        return NextResponse.json({ error: 'Failed to enable 2FA' }, { status: 500 })
      }
    } else {
      const { error: insertError } = await adminClient.from('two_factor_auth').insert({
        user_id: user.id,
        is_enabled: true,
      })

      if (insertError) {
        return NextResponse.json({ error: 'Failed to enable 2FA' }, { status: 500 })
      }
    }

    return NextResponse.json({
      success: true,
      message: '2FA enabled successfully',
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
