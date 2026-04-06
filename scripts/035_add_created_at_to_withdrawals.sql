-- Add created_at column to withdrawals table if it doesn't exist
-- Some rows may already have requested_at; we copy it over as the default
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;

-- Back-fill created_at from requested_at for existing rows
UPDATE public.withdrawals
SET created_at = requested_at
WHERE created_at IS NULL AND requested_at IS NOT NULL;
