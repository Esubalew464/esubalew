-- Ensure service role can insert/update user_trade_control
ALTER TABLE public.user_trade_control DISABLE ROW LEVEL SECURITY;

-- Or if you want RLS enabled, add proper policies:
-- First, check if RLS is enabled
-- ALTER TABLE public.user_trade_control ENABLE ROW LEVEL SECURITY;

-- Drop conflicting policies if they exist
DROP POLICY IF EXISTS "Users can manage own trade control" ON public.user_trade_control;
DROP POLICY IF EXISTS "Admins can manage trade control" ON public.user_trade_control;

-- Add permissive policies that allow admin access
CREATE POLICY "Allow service role full access" ON public.user_trade_control
  FOR ALL 
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- Grant permissions to authenticated users
GRANT ALL PRIVILEGES ON public.user_trade_control TO authenticated;
