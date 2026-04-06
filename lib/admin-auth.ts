import { cookies } from 'next/headers'

const COOKIE_NAME = 'admin_session'

// Derive a signing secret from env. Falls back to a per-process random secret
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  (() => {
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

async function verifyToken(token: string): Promise<boolean> {
  try {
    const [payloadB64, sigHex] = token.split('.')
    if (!payloadB64 || !sigHex) return false
    const key = await getSigningKey()
    const sigBytes = Buffer.from(sigHex, 'hex')
    const payload = Buffer.from(payloadB64, 'base64url').toString()
    
    // Verify the signature
    const isValid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(payload))
    if (!isValid) return false
    
    // Check if token is expired (8 hours = 28800000 ms)
    const parts = payload.split(':')
    if (parts.length < 2) return false
    const issuedAt = parseInt(parts[1], 10)
    if (isNaN(issuedAt)) return false
    const maxAge = 8 * 60 * 60 * 1000 // 8 hours in ms
    if (Date.now() - issuedAt > maxAge) return false
    
    return true
  } catch {
    return false
  }
}

/**
 * Verifies that the current request has a valid admin session.
 * Returns true if authenticated, false otherwise.
 */
export async function verifyAdminSession(): Promise<boolean> {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(COOKIE_NAME)
    if (!session?.value) {
      return false
    }
    return await verifyToken(session.value)
  } catch {
    return false
  }
}

/**
 * Helper to create unauthorized response for admin APIs
 */
export function adminUnauthorizedResponse() {
  return Response.json({ error: 'Admin authentication required' }, { status: 401 })
}
