-- Add missing description column
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS description TEXT;

-- Add missing address column
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS address TEXT;

-- Add missing coin column
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS coin VARCHAR(50) DEFAULT 'USDT';

-- Add missing network column
ALTER TABLE public.withdrawals
ADD COLUMN IF NOT EXISTS network VARCHAR(100);
