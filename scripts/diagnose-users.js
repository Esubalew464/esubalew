import { createClient } from '@supabase/supabase-js'

async function diagnose() {
  console.log('[v0] Starting diagnostic...\n')
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('[v0] ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
  }
  
  const supabase = createClient(supabaseUrl, serviceRoleKey)
  
  // Get all auth users
  console.log('=== SUPABASE AUTH USERS ===')
  const { data: { users: authUsers }, error: authError } = await supabase.auth.admin.listUsers()
  
  if (authError) {
    console.error('Error fetching auth users:', authError)
    return
  }
  
  console.log(`Found ${authUsers?.length || 0} auth users:`)
  authUsers?.forEach(u => console.log(`  - ${u.email} (ID: ${u.id})`))
  
  const authUserIds = new Set(authUsers?.map(u => u.id) || [])
  
  console.log('\n=== TRADING ACCOUNTS IN DATABASE ===')
  const { data: accounts, error: accountsError } = await supabase
    .from('trading_accounts')
    .select('id, user_id, account_type, balance')
  
  if (accountsError) {
    console.error('Error fetching accounts:', accountsError)
    return
  }
  
  console.log(`Found ${accounts?.length || 0} trading accounts:`)
  accounts?.forEach(acc => {
    const userExists = authUserIds.has(acc.user_id)
    const status = userExists ? '✓ VALID' : '✗ ORPHANED'
    console.log(`  - Account: ${acc.id.slice(0, 8)}... | User: ${acc.user_id.slice(0, 8)}... | Type: ${acc.account_type} | Balance: ${acc.balance} | ${status}`)
  })
  
  // Find orphaned accounts
  const orphaned = accounts?.filter(acc => !authUserIds.has(acc.user_id)) || []
  console.log(`\n=== ORPHANED ACCOUNTS (${orphaned.length}) ===`)
  orphaned.forEach(acc => console.log(`  - ${acc.id.slice(0, 8)}... -> user ${acc.user_id.slice(0, 8)}...`))
  
  if (orphaned.length > 0) {
    console.log('\n[v0] DELETING ORPHANED ACCOUNTS...')
    const orphanedIds = orphaned.map(acc => acc.id)
    const { error: deleteError } = await supabase
      .from('trading_accounts')
      .delete()
      .in('id', orphanedIds)
    
    if (deleteError) {
      console.error('[v0] Delete failed:', deleteError)
    } else {
      console.log(`[v0] Successfully deleted ${orphanedIds.length} orphaned accounts`)
    }
  }
  
  console.log('\n[v0] Diagnostic complete!')
}

diagnose().catch(console.error)
