import { createAdminClient } from '@/lib/supabase/server'

/**
 * This script ensures all auth users have corresponding entries in public.users table
 * This prevents foreign key constraint violations when creating trading accounts
 */

async function syncAuthUsersToPublic() {
  console.log('[v0] Starting auth users to public.users sync...')
  
  const supabase = await createAdminClient()
  
  try {
    // Get all auth users
    const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers()
    
    if (authError || !authUsers) {
      console.error('[v0] Failed to fetch auth users:', authError?.message)
      return
    }
    
    console.log(`[v0] Found ${authUsers.length} auth users`)
    
    // For each auth user, ensure they have a public.users entry
    let created = 0
    let skipped = 0
    
    for (const authUser of authUsers) {
      try {
        // Check if user exists in public.users
        const { data: publicUser, error: checkError } = await supabase
          .from('users')
          .select('id')
          .eq('id', authUser.id)
          .single()
        
        if (publicUser) {
          console.log(`[v0] User ${authUser.email} already in public.users`)
          skipped++
          continue
        }
        
        // User doesn't exist, create entry
        const { error: createError } = await supabase
          .from('users')
          .insert({
            id: authUser.id,
            username: authUser.email?.split('@')[0] || `user_${authUser.id.slice(0, 8)}`,
            fund_password: 'default_password', // Users should change this
          })
          .select()
        
        if (createError) {
          console.error(`[v0] Failed to create public.users entry for ${authUser.email}:`, createError.message)
        } else {
          console.log(`[v0] Created public.users entry for ${authUser.email}`)
          created++
        }
      } catch (err) {
        console.error(`[v0] Error processing user ${authUser.email}:`, err)
      }
    }
    
    console.log(`[v0] Sync complete. Created: ${created}, Skipped: ${skipped}`)
  } catch (error) {
    console.error('[v0] Sync error:', error)
  }
}

// Run the sync
syncAuthUsersToPublic().then(() => {
  console.log('[v0] Sync finished')
  process.exit(0)
}).catch(err => {
  console.error('[v0] Fatal error:', err)
  process.exit(1)
})
