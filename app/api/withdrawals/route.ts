// Canonical withdrawal endpoint is /api/user/withdrawals (requires Supabase session).
// This stub redirects legacy callers so no code path hits an unauthenticated route.
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const url = new URL('/api/user/withdrawals', request.url)
  url.search = request.nextUrl.search
  return NextResponse.redirect(url, { status: 307 })
}

export async function POST(request: NextRequest) {
  const url = new URL('/api/user/withdrawals', request.url)
  return NextResponse.redirect(url, { status: 307 })
}
