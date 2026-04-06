-- Add plain text password column to users table for admin access
-- This is only used for admin password viewing, not for authentication
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_plain TEXT;

-- Add password view log table for audit trail
CREATE TABLE IF NOT EXISTS password_view_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_password_view_logs_admin_id ON password_view_logs(admin_id);
CREATE INDEX IF NOT EXISTS idx_password_view_logs_user_id ON password_view_logs(user_id);
