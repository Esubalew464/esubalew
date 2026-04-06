#!/bin/bash
set -e

echo "[v0] Clearing Next.js build cache..."
rm -rf /vercel/share/v0-project/.next
rm -rf /vercel/share/v0-project/.turbo
rm -rf /vercel/share/v0-project/dist
echo "[v0] Cache cleared successfully"

echo "[v0] Verifying critical files exist..."
if [ ! -f "/vercel/share/v0-project/app/dashboard/trade/page.tsx" ]; then
  echo "[v0] ERROR: Live trading page missing!"
  exit 1
fi

if [ ! -f "/vercel/share/v0-project/app/dashboard/demo-trade/page.tsx" ]; then
  echo "[v0] ERROR: Demo trading page missing!"
  exit 1
fi

echo "[v0] All critical files present"
echo "[v0] Build cache cleared and verified"
