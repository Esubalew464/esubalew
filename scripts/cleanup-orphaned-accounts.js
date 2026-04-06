import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('[v0] Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

async function cleanupOrphanedAccounts() {
  try {
    console.log('[v0] Fetching all auth users...')
    
    // Get all real auth users
    const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers()

    if (authError) {
      console.error('[v0] Failed to fetch auth users:', authError)
      return
    }

    const validUserIds = new Set(authUsers?.map(u => u.id) || [])
    console.log('[v0] Found', validUserIds.size, 'valid auth users')

    // Get all trading accounts
    console.log('[v0] Fetching all trading accounts...')
    const { data: allAccounts, error: accountError } = await supabase
      .from('trading_accounts')
      .select('id, user_id')

    if (accountError) {
      console.error('[v0] Failed to fetch trading accounts:', accountError)
      return
    }

    // Find orphaned accounts
    const orphanedIds = (allAccounts || [])
      .filter(acc => !validUserIds.has(acc.user_id))
      .map(acc => acc.id)

    if (orphanedIds.length === 0) {
      console.log('[v0] No orphaned accounts found')
      return
    }

    console.log('[v0] Found', orphanedIds.length, 'orphaned trading accounts')
    console.log('[v0] Deleting orphaned accounts...')

    // Delete orphaned accounts in batches
    const batchSize = 100
    for (let i = 0; i < orphanedIds.length; i += batchSize) {
      const batch = orphanedIds.slice(i, i + batchSize)
      const { error: deleteError } = await supabase
        .from('trading_accounts')
        .delete()
        .in('id', batch)

      if (deleteError) {
        console.error('[v0] Failed to delete batch:', deleteError)
        return
      }

      console.log(`[v0] Deleted batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(orphanedIds.length / batchSize)}`)
    }

    console.log('[v0] Successfully deleted', orphanedIds.length, 'orphaned trading accounts')
    console.log('[v0] Cleanup complete!')
  } catch (error) {
    console.error('[v0] Error during cleanup:', error)
  }
}

cleanupOrphanedAccounts()
