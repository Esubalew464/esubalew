import { NextRequest, NextResponse } from 'next/server'

/**
 * POST /api/email/send-2fa-code
 * Sends 2FA verification code email using Resend
 */
export async function POST(request: NextRequest) {
  try {
    const { email, code, userName } = await request.json()

    if (!email || !code) {
      return NextResponse.json({ error: 'Missing email or code' }, { status: 400 })
    }

    const resendApiKey = process.env.RESEND_API_KEY

    if (!resendApiKey) {
      // Dev fallback: return code in response when email is not configured
      return NextResponse.json({
        success: true,
        message: 'Code sent (RESEND_API_KEY not configured)',
        testCode: code,
      })
    }

    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev',
          to: email,
          subject: 'Your 2FA Verification Code - BitTrading',
          html: `
            <!DOCTYPE html>
            <html>
              <head>
                <style>
                  body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif; }
                  .container { max-width: 600px; margin: 0 auto; padding: 20px; background: #f9fafb; }
                  .card { background: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1); }
                  .header { text-align: center; margin-bottom: 24px; }
                  .logo { font-size: 28px; font-weight: bold; color: #0f172a; margin-bottom: 8px; }
                  .title { font-size: 24px; font-weight: bold; color: #1e293b; margin-bottom: 16px; }
                  .subtitle { font-size: 14px; color: #64748b; margin-bottom: 24px; }
                  .code-box { background: #f1f5f9; border: 2px solid #e2e8f0; border-radius: 8px; padding: 24px; text-align: center; margin: 32px 0; }
                  .code { font-size: 48px; font-weight: bold; letter-spacing: 8px; color: #0f172a; font-family: 'Courier New', monospace; }
                  .expiry { text-align: center; font-size: 12px; color: #94a3b8; margin: 16px 0; }
                  .footer { font-size: 12px; color: #64748b; text-align: center; margin-top: 24px; border-top: 1px solid #e2e8f0; padding-top: 16px; }
                </style>
              </head>
              <body>
                <div class="container">
                  <div class="card">
                    <div class="header">
                      <div class="logo">BitTrading</div>
                    </div>
                    <div class="title">Two-Factor Authentication</div>
                    <p style="color: #475569; margin-bottom: 16px;">Hello ${userName || 'User'},</p>
                    <p style="color: #475569; margin-bottom: 24px;">You requested a verification code to secure your account. Use the code below to continue:</p>
                    
                    <div class="code-box">
                      <div class="code">${code}</div>
                    </div>
                    
                    <div class="expiry">This code will expire in 10 minutes</div>
                    
                    <p style="color: #475569; margin: 24px 0;">If you didn't request this code, you can safely ignore this email. Your account remains secure.</p>
                    
                    <div class="footer">
                      <p>BitTrading Security • This is an automated message, please do not reply</p>
                      <p>© 2026 BitTrading. All rights reserved.</p>
                    </div>
                  </div>
                </div>
              </body>
            </html>
          `,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        return NextResponse.json(
          { error: result.message || 'Failed to send email' },
          { status: 500 }
        )
      }

      return NextResponse.json({
        success: true,
        message: 'Verification code sent to your email',
        emailId: result.id,
      })
    } catch {
      return NextResponse.json({ error: 'Failed to send email' }, { status: 500 })
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
