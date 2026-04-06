import { createClient } from '@supabase/supabase-js'

async function checkStatus() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!supabaseUrl || !serviceRoleKey) {
    console.error('[v0] Missing env vars')
    return
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey)

  // Check auth users
  console.log('[v0] Checking auth users...')
  const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers()
  if (authError) {
    console.error('[v0] Auth error:', authError)
  } else {
    console.log('[v0] Auth users count:', authUsers?.users?.length || 0)
    authUsers?.users?.forEach(u => console.log('[v0]  - ', u.id, u.email))
  }

  // Check public.users
  console.log('\n[v0] Checking public.users...')
  const { data: publicUsers, error: pubError } = await supabase
    .from('users')
    .select('*')
  if (pubError) {
    console.error('[v0] Public users error:', pubError)
  } else {
    console.log('[v0] Public users count:', publicUsers?.length || 0)
    publicUsers?.forEach(u => console.log('[v0]  - ', u.id, u.username))
  }

  // Check trading_accounts
  console.log('\n[v0] Checking trading_accounts...')
  const { data: accounts, error: accError } = await supabase
    .from('trading_accounts')
    .select('*')
  if (accError) {
    console.error('[v0] Accounts error:', accError)
  } else {
    console.log('[v0] Trading accounts count:', accounts?.length || 0)
    accounts?.forEach(a => console.log('[v0]  - User:', a.user_id, 'Type:', a.account_type, 'Balance:', a.balance))
  }
}

checkStatus().catch(console.error)
