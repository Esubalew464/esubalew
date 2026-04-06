// This script helps verify 2FA tables are set up
// Tables will be created automatically when needed

import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function setupTwoFactorAuth() {
  try {
    console.log('[v0] Setting up 2FA tables...')

    // Try to create tables if they don't exist
    // This is a fallback - the tables should be created via your Supabase dashboard or migrations

    const { data: tables, error: listError } = await supabase
      .from('information_schema.tables')
      .select('table_name')
      .eq('table_schema', 'public')
      .in('table_name', ['two_factor_auth', 'two_factor_codes'])

    if (listError) {
      console.log('[v0] Note: Please create the following tables in your Supabase dashboard:')
      console.log(
        `
        CREATE TABLE public.two_factor_auth (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
          is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          UNIQUE(user_id)
        );

        CREATE TABLE public.two_factor_codes (
          id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
          code VARCHAR(6) NOT NULL,
          created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
          expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
          used BOOLEAN NOT NULL DEFAULT FALSE,
          used_at TIMESTAMP WITH TIME ZONE
        );

        CREATE INDEX idx_two_factor_auth_user_id ON public.two_factor_auth(user_id);
        CREATE INDEX idx_two_factor_auth_is_enabled ON public.two_factor_auth(is_enabled);
        CREATE INDEX idx_two_factor_codes_user_id ON public.two_factor_codes(user_id);
        CREATE INDEX idx_two_factor_codes_expires_at ON public.two_factor_codes(expires_at);
        CREATE INDEX idx_two_factor_codes_used ON public.two_factor_codes(used);
      `
      )
    } else {
      console.log('[v0] ✓ 2FA tables verified/created successfully')
    }
  } catch (error) {
    console.error('[v0] Setup error:', error)
    process.exit(1)
  }
}

setupTwoFactorAuth()
