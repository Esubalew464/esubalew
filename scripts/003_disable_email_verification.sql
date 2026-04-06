-- This script disables email verification requirement in Supabase
-- It marks all new users as email_confirmed automatically
-- Note: This should only be done in development. Production should require email verification.

-- Update auth.users to disable email verification by setting email_confirmed_at
-- For any users who haven't confirmed yet, set them as confirmed
UPDATE auth.users 
SET email_confirmed_at = CURRENT_TIMESTAMP
WHERE email_confirmed_at IS NULL;

-- Create a trigger to automatically confirm email on signup
CREATE OR REPLACE FUNCTION public.auto_confirm_email()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE auth.users
  SET email_confirmed_at = CURRENT_TIMESTAMP
  WHERE id = NEW.id
  AND email_confirmed_at IS NULL;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- This trigger will run after a user is created in the users table
CREATE TRIGGER confirm_email_on_user_creation
AFTER INSERT ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.auto_confirm_email();
