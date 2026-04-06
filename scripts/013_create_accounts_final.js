import { createClient } from '@supabase/supabase-js'

async function createAccounts() {
  console.log('[v0] Creating trading accounts for all users...\n')
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('[v0] ERROR: Missing env vars')
    process.exit(1)
  }
  
  const supabase = createClient(supabaseUrl, serviceRoleKey)
  
  // Get all public users
  const { data: users, error: userError } = await supabase
    .from('public.users')
    .select('id')
  
  if (userError) {
    console.error('[v0] Error fetching users:', userError)
    process.exit(1)
  }
  
  console.log(`[v0] Found ${users.length} users to create accounts for\n`)
  
  for (const user of users) {
    console.log(`[v0] Creating trading account for user: ${user.id}`)
    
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
      console.error(`[v0] ERROR creating account for ${user.id}:`, error.message)
    } else {
      console.log(`[v0] ✓ Created account with ID: ${data.id}`)
    }
  }
  
  console.log('\n[v0] Done! Checking final count...')
  
  const { data: accounts, error: countError } = await supabase
    .from('trading_accounts')
    .select('*')
  
  if (countError) {
    console.error('[v0] Error counting accounts:', countError)
  } else {
    console.log(`[v0] Total trading accounts created: ${accounts.length}`)
  }
}

createAccounts()
