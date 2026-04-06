import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !serviceRoleKey) {
  console.error('[v0] ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function createAccounts() {
  console.log('[v0] Starting to create trading accounts...\n')

  // Get all public.users
  const { data: publicUsers, error: fetchError } = await supabase
    .from('users')
    .select('id, username')

  if (fetchError) {
    console.error('[v0] Error fetching public users:', fetchError.message)
    process.exit(1)
  }

  console.log(`[v0] Found ${publicUsers.length} public users\n`)

  let successCount = 0
  let errorCount = 0

  for (const user of publicUsers) {
    console.log(`[v0] Creating trading account for user: ${user.username} (${user.id})`)

    const { data, error } = await supabase
      .from('trading_accounts')
      .insert({
        user_id: user.id,
        account_type: 'live',
        balance: 0,
        initial_balance: 0,
        equity: 0,
        free_margin: 0,
      })
      .select()
      .single()

    if (error) {
      console.error(`[v0]   ✗ Failed: ${error.message}`)
      errorCount++
    } else {
      console.log(`[v0]   ✓ Created successfully`)
      successCount++
    }
  }

  console.log(`\n[v0] Results:`)
  console.log(`[v0] - Successfully created: ${successCount}`)
  console.log(`[v0] - Errors: ${errorCount}`)

  if (successCount > 0) {
    console.log(`[v0]\n✅ Trading accounts created! The balance control page should now work.`)
  }
}

createAccounts().catch(err => {
  console.error('[v0] Fatal error:', err)
  process.exit(1)
})
