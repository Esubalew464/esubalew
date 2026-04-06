-- Add coin and network columns to withdrawals table if they don't exist
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS coin VARCHAR(50) DEFAULT 'USDT';

ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS network VARCHAR(100);

-- Ensure wallet_address column exists
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS wallet_address TEXT;
