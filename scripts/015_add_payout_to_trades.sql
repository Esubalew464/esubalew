-- Add payout column to trades table if it doesn't exist
-- This column stores the amount to return to balance on trade completion
ALTER TABLE trades 
ADD COLUMN IF NOT EXISTS payout DECIMAL(15, 2) DEFAULT 0;

-- For existing trades, calculate payout based on profit_loss
-- If profit_loss is positive (win): payout = quantity + profit_loss
-- If profit_loss is negative or zero (loss): payout = 0
UPDATE trades
SET payout = CASE 
  WHEN profit_loss > 0 THEN quantity + profit_loss
  ELSE 0
END
WHERE payout = 0 AND status = 'closed';

-- For pending trades, we'll set payout when they complete
COMMENT ON COLUMN trades.payout IS 'Amount to return to balance when trade completes (principal + profit if win, 0 if loss)';
