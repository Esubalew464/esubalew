import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createUserSettingsTable() {
  try {
    console.log('[v0] Creating user_settings table...')
    
    // Execute raw SQL to create the table
    const { data, error } = await supabase.rpc('exec_sql', {
      sql: `
        CREATE TABLE IF NOT EXISTS public.user_settings (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL UNIQUE REFERENCES public.users(id) ON DELETE CASCADE,
          trade_mode TEXT NOT NULL DEFAULT 'auto' CHECK (trade_mode IN ('auto', 'win', 'lose')),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        );

        CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON public.user_settings(user_id);
      `
    })

    if (error) {
      console.error('[v0] Error creating table:', error)
      
      // Try alternative approach: insert and catch if table doesn't exist
      console.log('[v0] Attempting alternative approach...')
      const { error: insertError } = await supabase
        .from('user_settings')
        .insert({ user_id: '00000000-0000-0000-0000-000000000000', trade_mode: 'auto' })
      
      if (insertError?.message?.includes('relation "public.user_settings" does not exist')) {
        console.log('[v0] Table does not exist. Please create it manually or use Supabase dashboard.')
      }
    } else {
      console.log('[v0] Table created successfully')
    }
  } catch (err) {
    console.error('[v0] Unexpected error:', err)
  }
}

createUserSettingsTable()
