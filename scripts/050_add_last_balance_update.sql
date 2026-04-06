-- Add last_balance_update column to trading_accounts if it doesn't exist
-- This column tracks when the balance was last updated from completed trades
-- Prevents double-counting of profits in the PUT /api/user/trades endpoint

ALTER TABLE trading_accounts
ADD COLUMN IF NOT EXISTS last_balance_update TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Add updated_at column to trades if it doesn't exist
-- Tracks when each trade was created/updated for idempotent balance calculations
ALTER TABLE trades
ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Update all existing trades to have updated_at = created_at if null
UPDATE trades SET updated_at = created_at WHERE updated_at IS NULL;

COMMENT ON COLUMN trading_accounts.last_balance_update IS 'Timestamp of last balance update from completed trades. Used to prevent double-counting profits.';
COMMENT ON COLUMN trades.updated_at IS 'Timestamp when trade was created/updated. Used for idempotent balance calculations.';
