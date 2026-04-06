import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD
const COOKIE_NAME = 'admin_session'

// Service-role Supabase client — bypasses RLS, server-side only.
function getAdminSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
  return createClient(url, key)
}

// Ensure the admin is authenticated by checking the session cookie exists.
// The current-password check below provides the real security gate.
async function isAdminAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get(COOKIE_NAME)
    return !!(session?.value && session.value.length > 0)
  } catch {
    return false
  }
}

export async function POST(request: NextRequest) {
  try {
    // 1. Must have an active admin session
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { currentPassword, newPassword } = await request.json()

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: 'Missing required fields.' }, { status: 400 })
    }
    if (newPassword.length < 8) {
      return NextResponse.json({ error: 'New password must be at least 8 characters.' }, { status: 400 })
    }

    // 2. Verify the current password against Supabase hash first, then env var fallback
    const supabase = getAdminSupabase()
    const { data: row, error: fetchError } = await supabase
      .from('admin_settings')
      .select('password_hash')
      .eq('id', 'singleton')
      .maybeSingle()

    if (fetchError) {
      console.error('[admin/change-password] fetch error:', fetchError.message)
    }

    let currentValid = false
    if (row?.password_hash) {
      currentValid = await bcrypt.compare(currentPassword, row.password_hash)
    } else {
      // No stored hash yet — compare against plain env var (first-time use)
      currentValid = currentPassword === ADMIN_PASSWORD
    }

    if (!currentValid) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 401 })
    }

    // 3. Hash and upsert the new password
    const newHash = await bcrypt.hash(newPassword, 12)
    const { error: upsertError } = await supabase
      .from('admin_settings')
      .upsert(
        { id: 'singleton', password_hash: newHash, updated_at: new Date().toISOString() },
        { onConflict: 'id' }
      )

    if (upsertError) {
      console.error('[admin/change-password] upsert error:', upsertError.message)
      return NextResponse.json({ error: 'Failed to save new password.' }, { status: 500 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[admin/change-password] unexpected error:', err)
    return NextResponse.json({ error: 'Server error.' }, { status: 500 })
  }
}
