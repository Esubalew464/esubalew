-- Admin settings table for storing runtime-configurable admin credentials
-- This allows the admin to change their password without redeploying.

CREATE TABLE IF NOT EXISTS public.admin_settings (
  id          TEXT PRIMARY KEY DEFAULT 'singleton',
  password_hash TEXT,
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Only one row is ever used (the singleton row).
-- RLS: disable row-level security since this table is only accessed
-- via the service-role key (server-side admin client), never by end users.
ALTER TABLE public.admin_settings DISABLE ROW LEVEL SECURITY;
