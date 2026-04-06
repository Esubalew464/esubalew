-- Comprehensive fix for all three issues

-- 1. Ensure withdrawals table has all required columns
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN IF NOT EXISTS coin VARCHAR(50) DEFAULT 'USDT',
ADD COLUMN IF NOT EXISTS network VARCHAR(100);

-- 2. Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_withdrawals_created_at ON public.withdrawals(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_withdrawals_updated_at ON public.withdrawals(updated_at DESC);

-- 3. Ensure users table has cascade delete set up correctly
-- Delete any orphaned user_trade_control entries (users that don't exist in auth.users)
DELETE FROM public.user_trade_control 
WHERE user_id NOT IN (SELECT id FROM auth.users);

-- 4. Add ON DELETE CASCADE to user_trade_control foreign key if not already there
-- First drop the old constraint if it exists without cascade
ALTER TABLE public.user_trade_control
DROP CONSTRAINT IF EXISTS user_trade_control_user_id_fkey;

-- Then add the new one with cascade delete
ALTER TABLE public.user_trade_control
ADD CONSTRAINT user_trade_control_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- 5. Create index for efficient lookups
CREATE INDEX IF NOT EXISTS idx_user_trade_control_user_id ON public.user_trade_control(user_id);
CREATE INDEX IF NOT EXISTS idx_user_trade_control_trade_mode ON public.user_trade_control(trade_mode);

-- 6. Ensure users table also has proper cascade deletes
ALTER TABLE public.trading_accounts
DROP CONSTRAINT IF EXISTS trading_accounts_user_id_fkey;

ALTER TABLE public.trading_accounts
ADD CONSTRAINT trading_accounts_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- 7. Fix withdrawals foreign keys
ALTER TABLE public.withdrawals
DROP CONSTRAINT IF EXISTS withdrawals_user_id_fkey;

ALTER TABLE public.withdrawals
ADD CONSTRAINT withdrawals_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

-- 8. All transactions should also cascade
ALTER TABLE public.transactions
DROP CONSTRAINT IF EXISTS transactions_user_id_fkey;

ALTER TABLE public.transactions
ADD CONSTRAINT transactions_user_id_fkey 
FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
