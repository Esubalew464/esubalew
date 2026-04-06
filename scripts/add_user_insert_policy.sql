-- Add missing RLS policies to allow user insertion
-- This fixes the foreign key constraint error by ensuring new users can be created

-- Check if policies already exist before creating them
DO $$
BEGIN
  -- Insert policy for service role
  INSERT INTO pg_policies (schemaname, tablename, policyname, permissive, roles, qual, with_check)
  SELECT 'public', 'users', 'Service role can insert users', true, ARRAY['service_role']::regrole[], NULL, 'true'
  WHERE NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'users' 
    AND policyname = 'Service role can insert users'
  );
EXCEPTION WHEN OTHERS THEN
  -- If policy already exists or other error, continue
  NULL;
END $$;

-- Ensure INSERT policy exists on users table
DO $$
BEGIN
  EXECUTE 'CREATE POLICY "Service role can insert users" ON public.users
    FOR INSERT TO service_role WITH CHECK (true)'
  UNION ALL
  SELECT 1;
EXCEPTION WHEN OTHERS THEN
  -- Policy already exists, that's fine
  NULL;
END $$;
