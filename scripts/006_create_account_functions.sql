-- Create a stored procedure function that bypasses RLS for admin account creation
CREATE OR REPLACE FUNCTION public.create_trading_account(
  p_user_id UUID,
  p_account_type TEXT,
  p_balance NUMERIC,
  p_initial_balance NUMERIC,
  p_equity NUMERIC,
  p_free_margin NUMERIC
)
RETURNS public.trading_accounts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_account public.trading_accounts;
BEGIN
  INSERT INTO public.trading_accounts (
    user_id,
    account_type,
    balance,
    initial_balance,
    equity,
    free_margin,
    created_at,
    updated_at
  ) VALUES (
    p_user_id,
    p_account_type,
    p_balance,
    p_initial_balance,
    p_equity,
    p_free_margin,
    NOW(),
    NOW()
  )
  RETURNING * INTO v_account;
  
  RETURN v_account;
END;
$$;

-- Ensure function is executable by authenticated users
GRANT EXECUTE ON FUNCTION public.create_trading_account(UUID, TEXT, NUMERIC, NUMERIC, NUMERIC, NUMERIC) TO authenticated, service_role;
