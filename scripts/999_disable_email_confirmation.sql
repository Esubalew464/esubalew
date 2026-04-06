-- Disable email confirmation requirement in Supabase
-- This allows users to sign in without confirming their email

UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email_confirmed_at IS NULL;

-- Note: If you have issues with this script, you can also:
-- 1. Go to Supabase Dashboard > Authentication > Providers > Email
-- 2. Toggle OFF "Confirm email"
-- 3. This will auto-confirm all new signups
