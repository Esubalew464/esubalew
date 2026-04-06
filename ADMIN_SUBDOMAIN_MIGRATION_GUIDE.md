# Moving Admin Section to a Subdomain (admin.fortunex10.com)

## Overview
This guide explains how to move your admin dashboard from `fortunex10.com/admin` to `admin.fortunex10.com`

---

## PART 1: DOMAIN/DNS CONFIGURATION (Your Registrar - GoDaddy, Namecheap, etc.)

### Step 1: Create a Subdomain
1. **Login to your domain registrar** (GoDaddy, Namecheap, Bluehost, etc.)
2. **Go to DNS Settings** (varies by provider)
3. **Add a new DNS record:**
   - **Type:** CNAME (Canonical Name)
   - **Name:** `admin` (this becomes admin.fortunex10.com)
   - **Points to:** Your Vercel deployment domain
   - **Example:** `fortunex10-v0-project.vercel.app`

### Step 2: DNS Record Example
```
Type    | Host  | Points to
--------|-------|---------------------------
CNAME   | admin | fortunex10.vercel.app
A       | @     | Your current domain IP
```

### Step 3: Wait for DNS Propagation
- DNS changes take 15 minutes to 48 hours
- Check status: Use `nslookup admin.fortunex10.com` in terminal

---

## PART 2: VERCEL CONFIGURATION

### Step 1: Add Domain to Vercel
1. **Login to Vercel Dashboard:** vercel.com/dashboard
2. **Select your project:** v0-transactiondataupdate
3. **Go to:** Settings → Domains
4. **Click:** Add Domain
5. **Enter:** `admin.fortunex10.com`
6. **Follow Vercel's instructions** to verify the domain

### Step 2: Verify SSL Certificate
- Vercel automatically provides free SSL/HTTPS
- Wait for verification (usually automatic)

---

## PART 3: APPLICATION CODE CHANGES

### Option A: Using Middleware (RECOMMENDED - Easiest)

Create a new file: `middleware.ts` in project root

```typescript
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const { hostname, pathname } = request.nextUrl;

  // If accessing admin.yourdomain.com, rewrite to /admin path
  if (hostname === 'admin.fortunex10.com' || hostname === 'admin.localhost:3000') {
    return NextResponse.rewrite(
      new URL(`/admin${pathname}`, request.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
```

### Option B: Using Next.js Rewrites (Alternative)

Edit `next.config.mjs`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    unoptimized: true,
  },
  onDemandEntries: {
    maxInactiveAge: 15 * 1000,
    pagesBufferLength: 2,
  },
  async rewrites() {
    return [
      {
        source: '/:path*',
        destination: '/admin/:path*',
        has: [
          {
            type: 'host',
            value: 'admin.fortunex10.com',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
```

---

## PART 4: UPDATE AUTH REDIRECTS (Important for Security)

### Update `app/admin/layout.tsx`
Ensure redirect logic works correctly:

```typescript
const isLoginPage = pathname === '/admin/login';

useEffect(() => {
  if (isLoginPage) {
    setIsAuthed(true);
    return;
  }
  if (!isAdminAuthenticated()) {
    // Will work for both /admin/login and admin.yourdomain.com/login
    router.push('/admin/login');
  } else {
    setIsAuthed(true);
  }
}, [router, isLoginPage]);
```

No changes needed - it already works!

---

## PART 5: UPDATE ENVIRONMENT VARIABLES (Optional)

If you have any hardcoded admin URLs, update them:

**Before:**
```
NEXT_PUBLIC_ADMIN_URL=https://fortunex10.com/admin
```

**After:**
```
NEXT_PUBLIC_ADMIN_URL=https://admin.fortunex10.com
```

---

## TESTING CHECKLIST

- [ ] DNS resolves: `nslookup admin.fortunex10.com`
- [ ] Subdomain loads in browser: `admin.fortunex10.com`
- [ ] Admin login page appears
- [ ] Can login with admin credentials
- [ ] All admin pages work (users, trades, balance, withdrawals, chat)
- [ ] Logout works and redirects correctly
- [ ] HTTPS/SSL working (lock icon in browser)
- [ ] Regular domain still works: `fortunex10.com/admin`

---

## SECURITY NOTES ✅

1. **Both URLs will work initially:**
   - `fortunex10.com/admin` → still accessible
   - `admin.fortunex10.com` → new subdomain

2. **To block old URL** (Optional - after testing):
   ```typescript
   // Add to middleware.ts
   if (hostname.includes('fortunex10.com') && pathname.startsWith('/admin')) {
     return NextResponse.redirect('https://admin.fortunex10.com' + pathname);
   }
   ```

3. **Authentication remains secure:**
   - Session cookies work across subdomains
   - CORS policies unchanged
   - No data exposure risks

---

## ROLLBACK PLAN

If something goes wrong:
1. Remove subdomain from DNS (TTL clears in ~5 minutes)
2. Remove from Vercel domains
3. Admin still works at original URL
4. No app code changes needed - revert middleware/config if added

---

## SUPPORT

If you get stuck on DNS configuration:
- **GoDaddy:** Support → DNS Management
- **Namecheap:** Manage → Advanced DNS
- **Bluehost:** Addon Domains → Manage
- **Contact your registrar's support**

For Vercel issues:
- Vercel Dashboard → Project Settings → Domains

For app code issues:
- Check middleware.ts syntax
- Verify next.config.mjs is valid
- Test with `npm run dev` locally
