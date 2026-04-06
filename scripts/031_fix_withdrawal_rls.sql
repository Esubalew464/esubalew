-- Allow admin to update withdrawal status
CREATE POLICY "admin_update_withdrawals" ON public.withdrawals
FOR UPDATE
USING (auth.uid() IN (SELECT id FROM auth.users WHERE email = 'admin@fortunex10.com'))
WITH CHECK (auth.uid() IN (SELECT id FROM auth.users WHERE email = 'admin@fortunex10.com'));

-- Allow anyone to view their own withdrawals
CREATE POLICY "users_view_own_withdrawals" ON public.withdrawals
FOR SELECT
USING (auth.uid() = user_id);

-- Allow users to insert their own withdrawals
CREATE POLICY "users_insert_withdrawals" ON public.withdrawals
FOR INSERT
WITH CHECK (auth.uid() = user_id);
