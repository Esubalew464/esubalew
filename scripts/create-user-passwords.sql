-- Add password_plain column to users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS password_plain TEXT;

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_users_password_plain ON public.users(password_plain);
