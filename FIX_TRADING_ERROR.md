# Fix Trading Error: Add Missing Payout Column

You're getting the error: "Could not find the 'payout' column of 'trades' in the schema cache"

This is because the trades table is missing the `payout` column needed for trading functionality.

## Solution: Execute SQL in Supabase Dashboard

1. Go to your Supabase Dashboard: https://supabase.com/dashboard/project/YOUR_PROJECT_ID
2. Navigate to **SQL Editor** (left sidebar)
3. Click **"New Query"**
4. Copy and paste the SQL below
5. Click **"Run"** button

## SQL Query to Execute:

```sql
-- Add payout column to trades table if it doesn't exist
ALTER TABLE trades 
ADD COLUMN IF NOT EXISTS payout DECIMAL(15, 2) DEFAULT 0;

-- For existing closed trades, calculate payout based on profit_loss
UPDATE trades
SET payout = CASE 
  WHEN profit_loss > 0 THEN quantity + profit_loss
  ELSE 0
END
WHERE payout = 0 AND status = 'closed';

-- Add comment explaining the column
COMMENT ON COLUMN trades.payout IS 'Amount to return to balance when trade completes (principal + profit if win, 0 if loss)';
```

## What This Does:
- Adds the missing `payout` column to the trades table
- Sets default value to 0 for new trades
- Calculates payouts for existing closed trades
- Marks column with a helpful comment

## After Execution:
- Refresh your browser
- Try trading again - it should work now!
- The error will be gone and trades will process normally

## If Still Having Issues:
1. Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
2. Restart the trading application
3. Try creating a new trade
