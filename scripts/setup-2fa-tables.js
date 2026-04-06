import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('[v0] Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);

async function createTwoFactorTables() {
  try {
    console.log('[v0] Starting 2FA table creation...');

    // SQL to create tables
    const sql = `
      -- Create two_factor_auth table
      CREATE TABLE IF NOT EXISTS public.two_factor_auth (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
        is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
      );

      -- Create two_factor_codes table
      CREATE TABLE IF NOT EXISTS public.two_factor_codes (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
        code VARCHAR(6) NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
        used BOOLEAN NOT NULL DEFAULT FALSE,
        used_at TIMESTAMP WITH TIME ZONE
      );

      -- Create indexes
      CREATE INDEX IF NOT EXISTS idx_two_factor_auth_user_id ON public.two_factor_auth(user_id);
      CREATE INDEX IF NOT EXISTS idx_two_factor_auth_is_enabled ON public.two_factor_auth(is_enabled);
      CREATE INDEX IF NOT EXISTS idx_two_factor_codes_user_id ON public.two_factor_codes(user_id);
      CREATE INDEX IF NOT EXISTS idx_two_factor_codes_expires_at ON public.two_factor_codes(expires_at);
      CREATE INDEX IF NOT EXISTS idx_two_factor_codes_used ON public.two_factor_codes(used);

      -- Enable RLS
      ALTER TABLE public.two_factor_auth ENABLE ROW LEVEL SECURITY;
      ALTER TABLE public.two_factor_codes ENABLE ROW LEVEL SECURITY;

      -- Drop existing policies if they exist
      DROP POLICY IF EXISTS "Users can view their own 2FA settings" ON public.two_factor_auth;
      DROP POLICY IF EXISTS "Users can update their own 2FA settings" ON public.two_factor_auth;
      DROP POLICY IF EXISTS "Users can view their own 2FA codes" ON public.two_factor_codes;
      DROP POLICY IF EXISTS "Users can insert their own 2FA codes" ON public.two_factor_codes;

      -- Create RLS policies for two_factor_auth
      CREATE POLICY "Users can view their own 2FA settings"
      ON public.two_factor_auth FOR SELECT
      USING (auth.uid() = user_id);

      CREATE POLICY "Users can update their own 2FA settings"
      ON public.two_factor_auth FOR UPDATE
      USING (auth.uid() = user_id);

      -- Create RLS policies for two_factor_codes
      CREATE POLICY "Users can view their own 2FA codes"
      ON public.two_factor_codes FOR SELECT
      USING (auth.uid() = user_id);

      CREATE POLICY "Users can insert their own 2FA codes"
      ON public.two_factor_codes FOR INSERT
      WITH CHECK (auth.uid() = user_id);
    `;

    // Execute the SQL
    const { error } = await supabase.rpc('exec_sql', {
      sql: sql
    }).catch(async () => {
      // If rpc doesn't work, try direct execution
      console.log('[v0] Trying alternative method...');
      
      // Create tables one by one
      const { error: createTableError } = await supabase
        .from('two_factor_auth')
        .select('*')
        .limit(1);

      // If table doesn't exist, we need to create it differently
      // For now, log that we'll need manual SQL execution
      return { error: 'Please run SQL manually' };
    });

    if (error) {
      console.log('[v0] Note: Tables may need to be created manually via Supabase SQL Editor');
      console.log('[v0] Error:', error);
      return;
    }

    console.log('[v0] 2FA tables created successfully!');
    console.log('[v0] Tables created:');
    console.log('  - public.two_factor_auth');
    console.log('  - public.two_factor_codes');
    console.log('[v0] Indexes created for optimal performance');
    console.log('[v0] RLS policies configured for security');

  } catch (error) {
    console.error('[v0] Error creating 2FA tables:', error);
    console.log('[v0] Please manually execute the SQL queries in your Supabase SQL Editor');
    process.exit(1);
  }
}

createTwoFactorTables();
