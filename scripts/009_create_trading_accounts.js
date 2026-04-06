import { createClient } from '@supabase/supabase-js'

async function testAndFixBalance() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('[v0] Missing Supabase credentials')
    process.exit(1)
  }

  // Create admin client with service role key
  const supabase = createClient(supabaseUrl, serviceRoleKey)

  console.log('[v0] Testing trading account creation...\n')

  // Get all auth users
  const { data: { users }, error: usersError } = await supabase.auth.admin.listUsers()
  
  if (usersError) {
    console.error('[v0] Error fetching auth users:', usersError)
    process.exit(1)
  }

  console.log(`[v0] Found ${users.length} auth users\n`)

  if (users.length === 0) {
    console.log('[v0] No auth users to create accounts for')
    process.exit(0)
  }

  // Try to create trading accounts for all users
  for (const user of users) {
    console.log(`[v0] Processing user: ${user.email} (${user.id})`)

    // Check if account already exists
    const { data: existingAccounts } = await supabase
      .from('trading_accounts')
      .select()
      .eq('user_id', user.id)
      .eq('account_type', 'live')

    if (existingAccounts && existingAccounts.length > 0) {
      console.log(`[v0]   ✓ Live account already exists`)
      continue
    }

    // Create trading account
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
      console.error(`[v0]   ✗ Error creating account:`, error.message)
      console.error(`[v0]   Code:`, error.code)
    } else {
      console.log(`[v0]   ✓ Created live account successfully`)
    }
  }

  console.log('\n[v0] Done!')
}

testAndFixBalance().catch(err => {
  console.error('[v0] Fatal error:', err)
  process.exit(1)
})
