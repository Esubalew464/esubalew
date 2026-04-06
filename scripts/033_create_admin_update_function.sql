-- Create a function for admin to update withdrawal status without RLS restrictions
CREATE OR REPLACE FUNCTION public.admin_update_withdrawal_status(
  p_withdrawal_id UUID,
  p_status TEXT
)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  account_id UUID,
  amount NUMERIC,
  status TEXT,
  wallet_address TEXT,
  network TEXT,
  coin TEXT,
  created_at TIMESTAMP WITH TIME ZONE,
  processed_at TIMESTAMP WITH TIME ZONE
) AS $$
BEGIN
  RETURN QUERY
  UPDATE public.withdrawals
  SET 
    status = p_status,
    processed_at = CURRENT_TIMESTAMP
  WHERE id = p_withdrawal_id
  RETURNING 
    public.withdrawals.id,
    public.withdrawals.user_id,
    public.withdrawals.account_id,
    public.withdrawals.amount,
    public.withdrawals.status,
    public.withdrawals.wallet_address,
    public.withdrawals.network,
    public.withdrawals.coin,
    public.withdrawals.created_at,
    public.withdrawals.processed_at;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Disable RLS for admin_update_withdrawal_status function
ALTER FUNCTION public.admin_update_withdrawal_status(UUID, TEXT) OWNER TO postgres;
