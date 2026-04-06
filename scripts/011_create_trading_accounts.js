import { createClient } from '@supabase/supabase-js'

async function createTradingAccounts() {
  console.log('[v0] Creating trading accounts for all public users...\n')
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  
  if (!supabaseUrl || !serviceRoleKey) {
    console.error('[v0] ERROR: Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
    process.exit(1)
  }
  
  const supabase = createClient(supabaseUrl, serviceRoleKey)
  
  try {
    // Fetch all users from public.users
    console.log('[v0] Fetching all public users...')
    const { data: publicUsers, error: fetchError } = await supabase
      .from('users')
      .select('id, email')
    
    if (fetchError) {
      console.error('[v0] Error fetching users:', fetchError)
      process.exit(1)
    }
    
    console.log('[v0] Found', publicUsers?.length || 0, 'public users\n')
    
    if (!publicUsers || publicUsers.length === 0) {
      console.log('[v0] No users found. Exiting.')
      process.exit(0)
    }
    
    // For each user, create a live trading account if it doesn't exist
    for (const user of publicUsers) {
      console.log(`[v0] Processing: ${user.email} (${user.id})`)
      
      // Check if user already has a live trading account
      const { data: existingAccount, error: checkError } = await supabase
        .from('trading_accounts')
        .select('id')
        .eq('user_id', user.id)
        .eq('account_type', 'live')
        .single()
      
      if (existingAccount) {
        console.log(`[v0]   ✓ Live trading account already exists`)
        continue
      }
      
      // Create a new live trading account with $0 balance
      const { data: newAccount, error: createError } = await supabase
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
      
      if (createError) {
        console.error(`[v0]   ✗ Error creating account:`, createError.message)
        continue
      }
      
      console.log(`[v0]   ✓ Created live trading account`)
    }
    
    console.log('\n[v0] Done! All users now have live trading accounts.')
    
  } catch (error) {
    console.error('[v0] Fatal error:', error)
    process.exit(1)
  }
}

createTradingAccounts()
