#!/bin/bash

# Supabase Database Setup Script
# This script creates all necessary tables for the trading platform

echo "[v0] Starting Supabase database setup..."
echo ""
echo "This script uses psql to connect to your Supabase database."
echo "Your database credentials will be taken from environment variables."
echo ""

# Check for required environment variables
if [ -z "$POSTGRES_URL" ]; then
  echo "[v0] ERROR: POSTGRES_URL environment variable not set"
  exit 1
fi

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

echo "[v0] Step 1: Creating database tables..."
psql "$POSTGRES_URL" -f "$SCRIPT_DIR/001_supabase_initial_setup.sql" 2>&1 | head -20

if [ $? -ne 0 ]; then
  echo "[v0] ERROR: Failed to create tables"
  exit 1
fi

echo "[v0] ✓ Tables created successfully"
echo ""

sleep 2

echo "[v0] Step 2: Setting up RLS policies..."
psql "$POSTGRES_URL" -f "$SCRIPT_DIR/002_supabase_rls_policies.sql" 2>&1 | head -20

if [ $? -ne 0 ]; then
  echo "[v0] ERROR: Failed to create RLS policies"
  exit 1
fi

echo "[v0] ✓ RLS policies configured successfully"
echo ""

echo "[v0] ✓ Database setup completed!"
echo "[v0] Your database is now ready for use."
echo ""
echo "[v0] You can now:"
echo "  1. npm run dev"
echo "  2. Go to http://localhost:3000/auth/signup"
echo "  3. Create an account"
echo ""
