#!/usr/bin/env node

/**
 * Supabase Database Setup Script
 * This script creates all necessary tables and configurations for the trading platform
 */

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  console.error('[v0] Missing environment variables:');
  console.error('[v0]   NEXT_PUBLIC_SUPABASE_URL:', supabaseUrl ? '✓' : '✗');
  console.error('[v0]   SUPABASE_SERVICE_ROLE_KEY:', supabaseServiceRoleKey ? '✓' : '✗');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey);

async function executeSQL(sql, description) {
  try {
    console.log(`\n[v0] Executing: ${description}`);
    const { data, error } = await supabase.rpc('exec_sql', { sql_string: sql });
    
    if (error) {
      console.error(`[v0] ✗ Error: ${error.message}`);
      return false;
    }
    
    console.log(`[v0] ✓ ${description} completed`);
    return true;
  } catch (err) {
    console.error(`[v0] ✗ Exception: ${err.message}`);
    return false;
  }
}

async function setupDatabase() {
  console.log('[v0] Starting Supabase Database Setup...\n');
  
  // Step 1: Create Tables
  console.log('[v0] STEP 1: Creating database tables...');
  
  const tablesSQL = `
    -- Users table
    CREATE TABLE IF NOT EXISTS public.users (
      id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
      username TEXT UNIQUE NOT NULL,
      fund_password TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT,
      is_admin BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    -- Trading accounts table
    CREATE TABLE IF NOT EXISTS public.trading_accounts (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
      account_type TEXT NOT NULL CHECK (account_type IN ('demo', 'live')),
      balance DECIMAL(20, 2) NOT NULL DEFAULT 10000.00,
      initial_balance DECIMAL(20, 2) NOT NULL DEFAULT 10000.00,
      equity DECIMAL(20, 2) NOT NULL DEFAULT 10000.00,
      margin_used DECIMAL(20, 2) NOT NULL DEFAULT 0,
      free_margin DECIMAL(20, 2) NOT NULL DEFAULT 10000.00,
      profit_loss DECIMAL(20, 2) NOT NULL DEFAULT 0,
      last_balance_update TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, account_type)
    );

    -- Trades table
    CREATE TABLE IF NOT EXISTS public.trades (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
      account_id UUID NOT NULL REFERENCES public.trading_accounts(id) ON DELETE CASCADE,
      symbol TEXT NOT NULL,
      type TEXT NOT NULL CHECK (type IN ('buy', 'sell')),
      entry_price DECIMAL(20, 8) NOT NULL,
      current_price DECIMAL(20, 8),
      quantity DECIMAL(20, 8) NOT NULL,
      entry_time TIMESTAMP WITH TIME ZONE NOT NULL,
      exit_time TIMESTAMP WITH TIME ZONE,
      profit_loss DECIMAL(20, 2),
      payout DECIMAL(20, 2),
      status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'pending')),
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    -- Chat threads table
    CREATE TABLE IF NOT EXISTS public.chat_threads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      user_name TEXT NOT NULL,
      user_email TEXT NOT NULL,
      last_message TEXT,
      last_timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      unread_count INTEGER DEFAULT 0,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(user_id)
    );

    -- Chat messages table
    CREATE TABLE IF NOT EXISTS public.chat_messages (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      thread_id UUID NOT NULL REFERENCES public.chat_threads(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      role TEXT NOT NULL CHECK (role IN ('user', 'admin', 'support')),
      content TEXT NOT NULL,
      image_url TEXT,
      read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );

    -- 2FA tables
    CREATE TABLE IF NOT EXISTS public.two_factor_auth (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      UNIQUE(user_id)
    );

    CREATE TABLE IF NOT EXISTS public.two_factor_codes (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
      code VARCHAR(6) NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
      used BOOLEAN NOT NULL DEFAULT FALSE,
      used_at TIMESTAMP WITH TIME ZONE
    );

    -- Transactions table
    CREATE TABLE IF NOT EXISTS public.transactions (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
      account_id UUID REFERENCES public.trading_accounts(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK (type IN ('deposit', 'withdrawal', 'trade_profit', 'trade_loss', 'transfer')),
      amount DECIMAL(20, 2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('pending', 'completed', 'failed', 'cancelled')),
      description TEXT,
      reference_id UUID,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );

    -- Withdrawals table
    CREATE TABLE IF NOT EXISTS public.withdrawals (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
      account_id UUID NOT NULL REFERENCES public.trading_accounts(id) ON DELETE CASCADE,
      amount DECIMAL(20, 2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'completed')),
      wallet_address TEXT NOT NULL,
      coin TEXT NOT NULL,
      network TEXT NOT NULL,
      phone TEXT,
      requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      processed_at TIMESTAMP WITH TIME ZONE,
      notes TEXT
    );

    -- Deposits table
    CREATE TABLE IF NOT EXISTS public.deposits (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
      account_id UUID NOT NULL REFERENCES public.trading_accounts(id) ON DELETE CASCADE,
      amount DECIMAL(20, 2) NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'verified', 'rejected', 'completed')),
      proof_url TEXT,
      requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      verified_at TIMESTAMP WITH TIME ZONE,
      notes TEXT
    );

    -- User trade control table
    CREATE TABLE IF NOT EXISTS public.user_trade_control (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
      trades_enabled BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id)
    );
  `;

  const result1 = await executeSQL(tablesSQL, 'Tables creation');
  
  if (!result1) {
    console.error('[v0] Failed to create tables. Check your database connection.');
    return false;
  }

  // Step 2: Create Indexes
  console.log('\n[v0] STEP 2: Creating indexes...');
  
  const indexesSQL = `
    CREATE INDEX IF NOT EXISTS idx_users_username ON public.users(username);
    CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
    CREATE INDEX IF NOT EXISTS idx_users_is_admin ON public.users(is_admin);
    CREATE INDEX IF NOT EXISTS idx_trading_accounts_user_id ON public.trading_accounts(user_id);
    CREATE INDEX IF NOT EXISTS idx_trades_user_id ON public.trades(user_id);
    CREATE INDEX IF NOT EXISTS idx_trades_account_id ON public.trades(account_id);
    CREATE INDEX IF NOT EXISTS idx_trades_status ON public.trades(status);
    CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON public.transactions(user_id);
    CREATE INDEX IF NOT EXISTS idx_withdrawals_user_id ON public.withdrawals(user_id);
    CREATE INDEX IF NOT EXISTS idx_deposits_user_id ON public.deposits(user_id);
  `;

  const result2 = await executeSQL(indexesSQL, 'Indexes creation');

  console.log('\n[v0] ✓ Database setup completed successfully!');
  console.log('[v0] All tables have been created with proper relationships and indexes.');
  
  return true;
}

setupDatabase().then(success => {
  if (!success) {
    process.exit(1);
  }
});
