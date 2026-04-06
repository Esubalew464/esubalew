import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createTwoFactorTables() {
  try {
    console.log('Creating 2FA tables...')

    // Create two_factor_auth table
    const { error: createAuthTableError } = await supabase.from('two_factor_auth').select('*').limit(1)
    
    if (createAuthTableError?.code === 'PGRST116') {
      // Table doesn't exist, create it
      const sql = `
        CREATE TABLE IF NOT EXISTS public.two_factor_auth (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
          is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(user_id)
        );

        CREATE TABLE IF NOT EXISTS public.two_factor_codes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
          code VARCHAR(6) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
          used BOOLEAN NOT NULL DEFAULT FALSE,
          used_at TIMESTAMP WITH TIME ZONE
        );

        CREATE INDEX IF NOT EXISTS idx_two_factor_auth_user_id ON public.two_factor_auth(user_id);
        CREATE INDEX IF NOT EXISTS idx_two_factor_auth_is_enabled ON public.two_factor_auth(is_enabled);
        CREATE INDEX IF NOT EXISTS idx_two_factor_codes_user_id ON public.two_factor_codes(user_id);
        CREATE INDEX IF NOT EXISTS idx_two_factor_codes_expires_at ON public.two_factor_codes(expires_at);
        CREATE INDEX IF NOT EXISTS idx_two_factor_codes_used ON public.two_factor_codes(used);

        ALTER TABLE public.two_factor_auth ENABLE ROW LEVEL SECURITY;
        ALTER TABLE public.two_factor_codes ENABLE ROW LEVEL SECURITY;
      `

      const { error } = await supabase.rpc('exec_sql', { sql })
      
      if (error) {
        console.error('Error creating tables:', error)
      } else {
        console.log('✓ 2FA tables created successfully')
      }
    } else {
      console.log('✓ 2FA tables already exist')
    }

  } catch (error) {
    console.error('Fatal error:', error)
    process.exit(1)
  }
}

createTwoFactorTables()
