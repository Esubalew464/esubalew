-- RLS Policies for users table
CREATE POLICY "Users can read their own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for trading_accounts table
CREATE POLICY "Users can view their own trading accounts" ON public.trading_accounts
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trading accounts" ON public.trading_accounts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trading accounts" ON public.trading_accounts
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trading accounts" ON public.trading_accounts
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for trades table
CREATE POLICY "Users can view their own trades" ON public.trades
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own trades" ON public.trades
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own trades" ON public.trades
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own trades" ON public.trades
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for chat_threads table
CREATE POLICY "Users can view their own chat threads" ON public.chat_threads
  FOR SELECT USING (auth.uid() = user_id OR auth.uid() = admin_id);

CREATE POLICY "Users can create chat threads" ON public.chat_threads
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chat threads" ON public.chat_threads
  FOR UPDATE USING (auth.uid() = user_id OR auth.uid() = admin_id);

-- RLS Policies for chat_messages table
CREATE POLICY "Users can view messages in their threads" ON public.chat_messages
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.chat_threads 
      WHERE chat_threads.id = chat_messages.thread_id 
      AND (chat_threads.user_id = auth.uid() OR chat_threads.admin_id = auth.uid())
    )
  );

CREATE POLICY "Users can insert messages in their threads" ON public.chat_messages
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chat_threads 
      WHERE chat_threads.id = thread_id 
      AND (chat_threads.user_id = auth.uid() OR chat_threads.admin_id = auth.uid())
    ) AND auth.uid() = user_id
  );

-- RLS Policies for withdrawals table
CREATE POLICY "Users can view their own withdrawals" ON public.withdrawals
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create withdrawals" ON public.withdrawals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own withdrawal requests" ON public.withdrawals
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

-- RLS Policies for deposits table
CREATE POLICY "Users can view their own deposits" ON public.deposits
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can create deposit requests" ON public.deposits
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their own deposit requests" ON public.deposits
  FOR UPDATE USING (auth.uid() = user_id AND status = 'pending');

-- RLS Policies for admin_trade_controls table (admin only)
CREATE POLICY "Admins can manage trade controls" ON public.admin_trade_controls
  FOR SELECT USING (auth.uid() = admin_id);

CREATE POLICY "Admins can create trade controls" ON public.admin_trade_controls
  FOR INSERT WITH CHECK (auth.uid() = admin_id);
