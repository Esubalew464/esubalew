-- ============================================================================
-- SUPABASE ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
-- Run this script after the initial setup to configure security policies

-- ============================================================================
-- 1. USERS TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own profile
CREATE POLICY "Users can view own profile" ON public.users
  FOR SELECT USING (auth.uid() = id);

-- Service role can insert users (for signup)
CREATE POLICY "Service role can insert users" ON public.users
  FOR INSERT WITH CHECK (true);

-- Users can update their own profile
CREATE POLICY "Users can update own profile" ON public.users
  FOR UPDATE USING (auth.uid() = id);

-- ============================================================================
-- 2. TRADING ACCOUNTS TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own trading accounts
CREATE POLICY "Users can view own accounts" ON public.trading_accounts
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own trading accounts
CREATE POLICY "Users can insert own accounts" ON public.trading_accounts
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own trading accounts
CREATE POLICY "Users can update own accounts" ON public.trading_accounts
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- 3. TRADES TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own trades
CREATE POLICY "Users can view own trades" ON public.trades
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own trades
CREATE POLICY "Users can insert own trades" ON public.trades
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own trades
CREATE POLICY "Users can update own trades" ON public.trades
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- 4. TRANSACTIONS TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own transactions
CREATE POLICY "Users can view own transactions" ON public.transactions
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert their own transactions (through API)
CREATE POLICY "Users can insert own transactions" ON public.transactions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 5. WITHDRAWALS TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own withdrawals
CREATE POLICY "Users can view own withdrawals" ON public.withdrawals
  FOR SELECT USING (auth.uid() = user_id);

-- Users can create withdrawal requests
CREATE POLICY "Users can create withdrawals" ON public.withdrawals
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 6. DEPOSITS TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own deposits
CREATE POLICY "Users can view own deposits" ON public.deposits
  FOR SELECT USING (auth.uid() = user_id);

-- Users can create deposit records
CREATE POLICY "Users can create deposits" ON public.deposits
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- 7. TWO FACTOR AUTH TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own 2FA settings
CREATE POLICY "Users can view own 2fa" ON public.two_factor_auth
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert/update their own 2FA
CREATE POLICY "Users can manage own 2fa" ON public.two_factor_auth
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own 2fa" ON public.two_factor_auth
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- 8. TWO FACTOR CODES TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own codes
CREATE POLICY "Users can view own codes" ON public.two_factor_codes
  FOR SELECT USING (auth.uid() = user_id);

-- Users can insert codes (only for themselves)
CREATE POLICY "Users can insert own codes" ON public.two_factor_codes
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can update their own codes
CREATE POLICY "Users can update own codes" ON public.two_factor_codes
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- 9. USER TRADE CONTROL TABLE RLS POLICIES
-- ============================================================================

-- Users can view their own trade control
CREATE POLICY "Users can view own trade control" ON public.user_trade_control
  FOR SELECT USING (auth.uid() = user_id);

-- Users can manage their trade control
CREATE POLICY "Users can manage trade control" ON public.user_trade_control
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update trade control" ON public.user_trade_control
  FOR UPDATE USING (auth.uid() = user_id);

-- ============================================================================
-- 10. GRANT PERMISSIONS
-- ============================================================================

-- Grant public schema permissions
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT USAGE ON SCHEMA public TO anon;

-- Grant table permissions to authenticated users
GRANT SELECT, INSERT, UPDATE ON public.users TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.trading_accounts TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.trades TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.transactions TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.withdrawals TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.deposits TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.two_factor_auth TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.two_factor_codes TO authenticated;
GRANT SELECT, INSERT, UPDATE ON public.user_trade_control TO authenticated;
GRANT SELECT ON public.chat_threads TO authenticated;
GRANT SELECT, INSERT ON public.chat_messages TO authenticated;

-- Grant sequence permissions (for INSERT operations)
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- ============================================================================
-- RLS POLICIES SETUP COMPLETE
-- ============================================================================
