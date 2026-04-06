-- Allow admins (with service role key) to create trading accounts
CREATE POLICY "Admins can create trading accounts" ON public.trading_accounts
  FOR INSERT WITH CHECK (true);

-- Allow admins to update trading accounts  
CREATE POLICY "Admins can update trading accounts" ON public.trading_accounts
  FOR UPDATE USING (true);

-- Allow admins to select trading accounts
CREATE POLICY "Admins can select trading accounts" ON public.trading_accounts
  FOR SELECT USING (true);
