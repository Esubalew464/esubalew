-- FIX: Handle Supabase Auth User Creation and Sync
-- This script ensures the public.users table stays in sync with auth.users

-- Disable RLS temporarily to allow inserts
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- Allow anyone to insert into users table (we'll secure with policies later)
CREATE POLICY "Enable insert for authentication" ON public.users
  FOR INSERT
  WITH CHECK (true);

-- Allow authenticated users to read their own data
CREATE POLICY "Users can read own data" ON public.users
  FOR SELECT
  USING (auth.uid() = id);

-- Allow authenticated users to update their own data
CREATE POLICY "Users can update own data" ON public.users
  FOR UPDATE
  USING (auth.uid() = id);

-- Re-enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Create a function to handle new auth user creation
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE PLPGSQL
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, phone, username, fund_password)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NEW.email::text, '') || '_' || substring(gen_random_uuid()::text, 1, 8),
    substring(gen_random_uuid()::text, 1, 8)
  )
  ON CONFLICT (id) DO NOTHING;
  
  RETURN NEW;
END;
$$;

-- Create trigger for new auth users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_auth_user();
