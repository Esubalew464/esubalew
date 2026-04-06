-- Add created_at column to withdrawals table if it doesn't exist
-- The original schema only had requested_at, but some queries expect created_at
ALTER TABLE public.withdrawals
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

-- Backfill created_at from requested_at for any existing rows
UPDATE public.withdrawals
SET created_at = requested_at
WHERE created_at IS NULL AND requested_at IS NOT NULL;
