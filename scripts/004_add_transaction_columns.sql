-- Add missing columns to transactions table
ALTER TABLE public.transactions
ADD COLUMN IF NOT EXISTS method TEXT DEFAULT 'crypto',
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'USD';

-- Update existing transaction records with defaults
UPDATE public.transactions 
SET method = 'crypto', currency = 'USD'
WHERE method IS NULL OR currency IS NULL;

-- Add comment
COMMENT ON COLUMN public.transactions.method IS 'Payment method (crypto, bank_transfer, etc)';
COMMENT ON COLUMN public.transactions.currency IS 'Currency denomination (USD, EUR, etc)';
