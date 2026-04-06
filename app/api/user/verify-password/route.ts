import { createClient, createAdminClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

// Server-side password verification — never exposes auth logic to the browser.
export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user || !user.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { password } = await request.json()
    if (!password) {
      return NextResponse.json({ error: 'Password is required' }, { status: 400 })
    }

    // Use the admin client to verify the password via a sign-in attempt
    // The adminClient's signInWithPassword does NOT affect the user's browser session
    // because it runs server-side with service role - the session is discarded
    const adminClient = await createAdminClient()
    const { error } = await adminClient.auth.signInWithPassword({
      email: user.email,
      password,
    })

    if (error) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 })
    }

    // Note: The adminClient session created above is server-side only and
    // doesn't persist to the browser - user's existing session is unaffected
    return NextResponse.json({ valid: true })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Server error' },
      { status: 500 }
    )
  }
}
