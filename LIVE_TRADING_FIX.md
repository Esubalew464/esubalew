# Live Trading Fix - Root Cause Analysis and Solution

## Problem Identified

The live trading page (`/dashboard/trade`) was showing a client-side exception error with the message:
> "Application error: a client-side exception has occurred while loading www.fortunex10.com"

## Root Cause

**Endpoint Mismatch**: The trade page was hardcoded to use `accountType = 'live'` (line 52) but was calling the **demo account endpoints** instead of the **live trading account endpoints**.

### Specific Issues:

1. **Line 261** (Balance Fetch):
   - **Was**: `fetch('/api/user/demo-account')`
   - **Should be**: `fetch('/api/user/trading-accounts?type=live')`
   - **Impact**: Fetched balance from demo account instead of live account

2. **Line 337** (Balance Update):
   - **Was**: `fetch('/api/user/demo-account', {...})`
   - **Should be**: `fetch('/api/user/trading-accounts', {...})`
   - **Impact**: Updated demo account balance instead of live account balance

3. **Missing POST Handler**:
   - The `/api/user/trading-accounts` endpoint didn't have a POST handler
   - The `/api/user/demo-account` endpoint is intended only for demo trading

## Solution Implemented

### 1. Fixed Trade Page Endpoints (`app/dashboard/trade/page.tsx`)

**Balance Update Effect (Lines 256-275)**:
```typescript
// Changed from demo-account to trading-accounts with accountType parameter
const res = await fetch(`/api/user/trading-accounts?type=${accountType}`);
```

**Trade Completion Balance Update (Lines 340-344)**:
```typescript
// Changed from demo-account to trading-accounts with account type
await fetch('/api/user/trading-accounts', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ balance: newBalance, accountType }),
});
```

### 2. Added POST Handler to Trading Accounts API (`app/api/user/trading-accounts/route.ts`)

Added a POST method that:
- Accepts `balance` and `accountType` parameters
- Validates balance is a valid number
- Fetches the existing trading account
- Creates a new account if it doesn't exist
- Updates the balance, equity, and free_margin fields
- Returns the updated account

## Impact

✅ **Fixed**: The live trading page now correctly uses the live trading account endpoints
✅ **Consistent**: Both fetching and updating balances use the same unified endpoint
✅ **Flexible**: Supports both 'live' and 'demo' account types through parameters
✅ **Graceful**: Creates accounts automatically if they don't exist

## Testing Verification

The fix ensures:
1. Live trading reads from the correct live trading account
2. Trade balance updates correctly modify the live account
3. The endpoint is unified for all trading account operations
4. Demo and live accounts remain separate and don't interfere with each other

## Files Modified

1. `/app/dashboard/trade/page.tsx` - Updated balance fetch and update endpoints
2. `/app/api/user/trading-accounts/route.ts` - Added POST handler for balance updates
