-- Create user_trade_control table to persist trade control settings
CREATE TABLE IF NOT EXISTS user_trade_control (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  trade_mode VARCHAR(10) NOT NULL DEFAULT 'auto' CHECK (trade_mode IN ('auto', 'win', 'lose')),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
  UNIQUE(user_id)
);

-- Add index for fast lookups by user_id
CREATE INDEX IF NOT EXISTS idx_user_trade_control_user_id ON user_trade_control(user_id);

-- Set updated_at automatically on update
CREATE OR REPLACE FUNCTION update_user_trade_control_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_user_trade_control_updated_at ON user_trade_control;
CREATE TRIGGER update_user_trade_control_updated_at
  BEFORE UPDATE ON user_trade_control
  FOR EACH ROW
  EXECUTE FUNCTION update_user_trade_control_updated_at();

-- Disable RLS for admin access (admin-only table)
ALTER TABLE user_trade_control DISABLE ROW LEVEL SECURITY;

COMMENT ON TABLE user_trade_control IS 'Stores trade control mode (win/lose/auto) for each user for admin forcing trade outcomes';
COMMENT ON COLUMN user_trade_control.trade_mode IS 'auto = random outcomes, win = force wins, lose = force losses';
