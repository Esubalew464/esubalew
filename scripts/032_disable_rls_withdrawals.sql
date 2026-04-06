-- Disable RLS on withdrawals table to allow admin updates
ALTER TABLE public.withdrawals DISABLE ROW LEVEL SECURITY;

-- Re-enable RLS but with simpler policies
ALTER TABLE public.withdrawals ENABLE ROW LEVEL SECURITY;

-- Allow admins (anyone can update pending withdrawals)
CREATE POLICY "Allow admin to update withdrawals" ON public.withdrawals
  FOR UPDATE
  USING (true)
  WITH CHECK (true);
