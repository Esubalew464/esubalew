-- Create two_factor_auth table
CREATE TABLE IF NOT EXISTS public.two_factor_auth (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Create indexes for two_factor_auth
CREATE INDEX IF NOT EXISTS idx_two_factor_auth_user_id ON public.two_factor_auth(user_id);
CREATE INDEX IF NOT EXISTS idx_two_factor_auth_is_enabled ON public.two_factor_auth(is_enabled);

-- Enable RLS for two_factor_auth
ALTER TABLE public.two_factor_auth ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for viewing own 2FA settings
CREATE POLICY IF NOT EXISTS "users_can_view_own_2fa" ON public.two_factor_auth
  FOR SELECT USING (auth.uid() = user_id);

-- Create RLS policy for updating own 2FA settings
CREATE POLICY IF NOT EXISTS "users_can_update_own_2fa" ON public.two_factor_auth
  FOR UPDATE USING (auth.uid() = user_id);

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

-- Create indexes for two_factor_codes
CREATE INDEX IF NOT EXISTS idx_two_factor_codes_user_id ON public.two_factor_codes(user_id);
CREATE INDEX IF NOT EXISTS idx_two_factor_codes_expires_at ON public.two_factor_codes(expires_at);
CREATE INDEX IF NOT EXISTS idx_two_factor_codes_used ON public.two_factor_codes(used);

-- Enable RLS for two_factor_codes
ALTER TABLE public.two_factor_codes ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for managing own 2FA codes
CREATE POLICY IF NOT EXISTS "users_can_manage_own_2fa_codes" ON public.two_factor_codes
  FOR ALL USING (auth.uid() = user_id);
