import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'

const ADMIN_DOMAIN = 'admin-infinity.com'

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const hostname = request.headers.get('host') || ''

  // Normalise hostname: strip port number and www prefix
  const host = hostname.replace(/:\d+$/, '').replace(/^www\./, '')

  const isAdminDomain = host === ADMIN_DOMAIN
  const isAdminPath = pathname === '/admin' || pathname.startsWith('/admin/')
  const isAdminApiPath = pathname.startsWith('/api/admin/')

  // ── Admin domain rules ───────────────────────────────────────────────────
  // On admin-infinity.com only /admin/* and its API routes are allowed.
  // Any other path is redirected to /admin/login.
  if (isAdminDomain) {
    if (!isAdminPath && !isAdminApiPath) {
      const loginUrl = request.nextUrl.clone()
      loginUrl.pathname = '/admin/login'
      return NextResponse.redirect(loginUrl)
    }
    // Let valid admin requests through (session handled by admin cookie)
    return NextResponse.next({ request })
  }

  // ── Main domain rules ────────────────────────────────────────────────────
  // On the main (user) domain, block all /admin/* paths AND admin API routes.
  // This prevents admin APIs from being called on the user domain.
  if (isAdminPath || isAdminApiPath) {
    // Return 403 Forbidden for admin API routes on main domain
    if (isAdminApiPath) {
      return NextResponse.json(
        { error: 'Admin API not accessible from this domain' }, 
        { status: 403 }
      )
    }
    // Redirect admin pages to home
    const homeUrl = request.nextUrl.clone()
    homeUrl.pathname = '/'
    return NextResponse.redirect(homeUrl)
  }

  // All other requests on the main domain go through the normal Supabase
  // session middleware so user auth cookies are refreshed correctly.
  return await updateSession(request)
}

export const config = {
  // Include api/admin/* routes in the matcher so middleware can protect them
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico|woff2?)).*)',
  ],
}
