import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD
const COOKIE_NAME = 'admin_session'

// Service-role Supabase client — only used to read the stored password hash.
function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) return null
  return createClient(url, key)
}

async function validateAdminPassword(inputPassword: string): Promise<boolean> {
  // 1. Try database-stored bcrypt hash first (set via Change Password page)
  try {
    const supabase = getAdminSupabase()
    if (supabase) {
      const { data } = await supabase
        .from('admin_settings')
        .select('password_hash')
        .eq('id', 'singleton')
        .maybeSingle()

      if (data?.password_hash) {
        return bcrypt.compare(inputPassword, data.password_hash)
      }
    }
  } catch {
    // If DB check fails, fall through to env var
  }

  // 2. Fall back to plain-text env var (first-time / no DB override set)
  return inputPassword === ADMIN_PASSWORD
}
// 8-hour session
const MAX_AGE = 60 * 60 * 8

// Derive a signing secret from env. Falls back to a per-process random secret
// so that the plain string 'authenticated' is never accepted, even in dev.
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  (() => {
    // Generate a one-time secret per cold start when env var is missing.
    // This means sessions won't survive server restarts without the env var,
    // which is the correct fail-safe behaviour.
    const arr = new Uint8Array(32)
    crypto.getRandomValues(arr)
    return Buffer.from(arr).toString('hex')
  })()

async function getSigningKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(SESSION_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign', 'verify']
  )
}

async function signToken(payload: string): Promise<string> {
  const key = await getSigningKey()
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(payload))
  const sigHex = Buffer.from(sig).toString('hex')
  // token = base64(payload).sigHex
  return `${Buffer.from(payload).toString('base64url')}.${sigHex}`
}

async function verifyToken(token: string): Promise<boolean> {
  try {
    const [payloadB64, sigHex] = token.split('.')
    if (!payloadB64 || !sigHex) return false
    const payload = Buffer.from(payloadB64, 'base64url').toString()
    const key = await getSigningKey()
    const sigBytes = Buffer.from(sigHex, 'hex')
    return crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(payload))
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
      return NextResponse.json(
        { error: 'Admin credentials are not configured. Set ADMIN_EMAIL and ADMIN_PASSWORD environment variables.' },
        { status: 503 }
      )
    }
    const { email, password } = await request.json()

    const passwordValid = await validateAdminPassword(password)
    if (email !== ADMIN_EMAIL || !passwordValid) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })
    }

    // Build a signed token: payload = "admin:<issuedAt>"
    const payload = `admin:${Date.now()}`
    const token = await signToken(payload)

    const cookieStore = await cookies()
    cookieStore.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: MAX_AGE,
    })

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function DELETE() {
  const cookieStore = await cookies()
  cookieStore.delete(COOKIE_NAME)
  return NextResponse.json({ success: true })
}

export async function GET() {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(COOKIE_NAME)
    if (!session?.value) {
      return NextResponse.json({ authenticated: false })
    }
    const valid = await verifyToken(session.value)
    return NextResponse.json({ authenticated: valid })
  } catch {
    return NextResponse.json({ authenticated: false })
  }
}
