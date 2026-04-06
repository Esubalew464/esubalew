-- Remove orphaned trading accounts that don't have matching auth users
-- This fixes the foreign key constraint violation issues

DELETE FROM trading_accounts 
WHERE user_id NOT IN (
  SELECT id FROM auth.users
);

-- Verify the cleanup
SELECT COUNT(*) as remaining_accounts FROM trading_accounts;
