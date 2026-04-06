import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('[v0] Missing Supabase environment variables')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function createPublicUsers() {
  console.log('[v0] Starting to create public.users records for all auth users...\n')

  try {
    // Get all auth users
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()

    if (authError) {
      console.error('[v0] Error fetching auth users:', authError)
      process.exit(1)
    }

    console.log(`[v0] Found ${authUsers.users.length} auth users\n`)

    // For each auth user, create a public.users record if it doesn't exist
    for (const authUser of authUsers.users) {
      const username = authUser.email?.split('@')[0] || `user_${authUser.id.slice(0, 8)}`
      const fundPassword = 'default_password' // You should change this

      console.log(`[v0] Processing: ${authUser.email} (${authUser.id})`)

      // Check if user already exists in public.users
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('id', authUser.id)
        .single()

      if (existingUser) {
        console.log(`[v0]   → Already exists in public.users`)
        continue
      }

      // Create the public.users record
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert({
          id: authUser.id,
          username: username,
          fund_password: fundPassword,
        })
        .select()
        .single()

      if (insertError) {
        console.error(`[v0]   ✗ Error creating user: ${insertError.message}`)
      } else {
        console.log(`[v0]   ✓ Created public.users record`)
      }
    }

    console.log('\n[v0] Done! Now all auth users have public.users records.')
    console.log('[v0] Trading accounts can now be created for these users.')
  } catch (error) {
    console.error('[v0] Unexpected error:', error)
    process.exit(1)
  }
}

createPublicUsers()
