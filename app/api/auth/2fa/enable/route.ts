import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

// Rate limiting: max 3 codes per user per 10 minutes
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 3

/**
 * POST /api/auth/2fa/enable
 * Initiates 2FA setup by sending a verification code to the user's email via Resend
 */
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })
    }

    const { email } = await request.json()

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 })
    }

    if (email !== user.email) {
      return NextResponse.json({ error: 'Email does not match your account' }, { status: 400 })
    }

    // Rate limiting check: count recent codes for this user
    const windowStart = new Date(Date.now() - RATE_LIMIT_WINDOW_MS).toISOString()
    const { count: recentCodeCount, error: countError } = await supabase
      .from('two_factor_codes')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .gte('created_at', windowStart)

    if (!countError && recentCodeCount !== null && recentCodeCount >= RATE_LIMIT_MAX_REQUESTS) {
      return NextResponse.json({ 
        error: `Too many code requests. Please wait before requesting another code.` 
      }, { status: 429 })
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString()

    const { error: insertError } = await supabase.from('two_factor_codes').insert({
      user_id: user.id,
      code,
      expires_at: expiresAt,
      used: false,
    })

    if (insertError) {
      return NextResponse.json({ error: 'Failed to generate code' }, { status: 500 })
    }

    try {
      const resendApiKey = process.env.RESEND_API_KEY
      const resendFromEmail = process.env.RESEND_FROM_EMAIL

      if (!resendApiKey) {
        throw new Error('Email service not configured - RESEND_API_KEY missing')
      }

      if (!resendFromEmail) {
        throw new Error('Email service not configured - RESEND_FROM_EMAIL missing. Please set a verified sender email address.')
      }

      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: resendFromEmail,
          to: email,
          subject: '2FA Verification Code - BitTrading',
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #333;">Two-Factor Authentication</h2>
              <p>Hello,</p>
              <p>Your verification code is:</p>
              <h1 style="color: #007bff; letter-spacing: 5px; font-size: 32px; text-align: center; margin: 20px 0;">
                ${code}
              </h1>
              <p style="color: #666;">
                This code will expire in <strong>10 minutes</strong>. Please do not share this code with anyone.
              </p>
              <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
              <p style="color: #999; font-size: 12px;">
                If you didn't request this code, please ignore this email.
              </p>
            </div>
          `,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Email service error: ${error.message || 'Failed to send email'}`)
      }
    } catch (emailError) {
      // Delete the stored code if email fails
      await supabase
        .from('two_factor_codes')
        .delete()
        .eq('code', code)
        .eq('user_id', user.id)

      const errorMessage = emailError instanceof Error ? emailError.message : String(emailError)
      return NextResponse.json(
        { error: `Email service error: ${errorMessage}` },
        { status: 500 }
      )
    }

    return NextResponse.json({
      success: true,
      message: 'Verification code sent to your email',
      expiresAt,
    })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
