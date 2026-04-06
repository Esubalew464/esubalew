# Trading System Integration Guide

## Overview
The trading platform has a fully integrated system where administrators can control trade outcomes for users, and the live trading page reflects those outcomes while updating the home dashboard in real-time.

## System Architecture

### 1. Trade Control Flow

#### Admin Control → Trade Execution → User Balance Update

```
Admin Panel (app/admin/trades/page.tsx)
    ↓
Set WIN/LOSE/AUTO for User
    ↓
API: /api/admin/trade-control (POST)
    ↓
Trade Control Store (lib/trade-control-store.ts)
    ├─ File System: .trade-control-store.json
    └─ Memory Cache: In-memory fallback
    ↓
When User Places Trade (app/dashboard/trade/page.tsx)
    ↓
Fetch Trade Mode from Trade Control Store
    ↓
Apply Trade Result (WIN/LOSE/AUTO)
    ↓
Update Balance in Database
    ↓
Home Dashboard Auto-Refreshes (every 5 seconds)
```

### 2. Key Components

#### A. Admin Trade Control Page
**File**: `app/admin/trades/page.tsx`
- Lists all registered users
- Shows current trade control mode for each user
- Allows admin to set mode to: WIN, LOSE, or AUTO
- Optimistic UI updates with server verification
- Manual refresh button to reload user list

**How it works**:
1. Admin clicks WIN/LOSE/AUTO button for a user
2. UI updates immediately (optimistic update)
3. Success message shown for 3 seconds
4. Request sent to API endpoint
5. Mode verified after 500ms to confirm persistence

#### B. Trade Control Store
**File**: `lib/trade-control-store.ts`
- Stores trade modes in `.trade-control-store.json` file
- Memory cache as fallback for Vercel serverless environment
- Handles file system failures gracefully
- Provides dual-storage: file + memory

**Functions**:
- `getTradeMode(userId)` - Retrieves current mode
- `setTradeMode(userId, mode)` - Sets and persists mode
- `getAllTradeModes()` - Gets all user modes
- `clearAllTradeModes()` - Clears all modes

#### C. Trade Control API
**File**: `app/api/admin/trade-control/route.ts`
- POST: Sets trade mode for a user
- GET: Retrieves current mode for a user
- Validates input and normalizes mode to lowercase

#### D. Live Trading Page
**File**: `app/dashboard/trade/page.tsx`
- User places trades (UP/DOWN direction)
- API fetches current trade mode for user
- Result determined:
  - **WIN**: User gains 7.5%-24% profit (based on duration)
  - **LOSE**: User loses trade amount
  - **AUTO**: 50/50 random outcome

**Trade Flow**:
1. User selects market (Crypto/Forex/Gold)
2. Selects pair (BTC/ETH/EUR etc)
3. Selects duration tier (30s-MEGA)
4. Enters amount and clicks UP/DOWN
5. Balance immediately deducted
6. API checks admin trade control mode
7. Result calculated based on mode
8. Trade countdown runs
9. On completion:
   - Database updated with trade result
   - Balance updated with profit/loss
   - Active trades cleared
   - UI shows result for 3 seconds

**Balance Updates**:
- Every 3 seconds when NOT trading
- Immediately after trade completion
- Syncs with database (Supabase)

#### E. Home Dashboard
**File**: `app/dashboard/home/page.tsx`
- Shows live account balance
- Displays total trades, win rate, total P&L
- Auto-refreshes every 5 seconds
- Fetches from API: `/api/user/trading-accounts?type=live`

**Refresh Mechanism**:
```typescript
useEffect(() => {
  refreshData();
  const interval = setInterval(refreshData, 5000);
  return () => clearInterval(interval);
}, []);
```

### 3. Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     Admin Control Center                      │
│  Admin sets: USER_123 → WIN mode                            │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓ (POST /api/admin/trade-control)
         ┌───────────────────┐
         │ Trade Control     │
         │ Store (File+Mem)  │
         └────────┬──────────┘
                  │
                  ↓ (Persisted)
    USER_123 → mode: 'win'
                  │
                  ├─────────────────────┐
                  ↓                     ↓
         ┌──────────────────┐  ┌──────────────────┐
         │ File System      │  │ Memory Cache     │
         │ .trade-control   │  │ (Volatile)       │
         │ -store.json      │  │ (Fallback)       │
         └──────────────────┘  └──────────────────┘
                  │
                  ↓
    ┌─────────────────────────────────────┐
    │ User Places Trade (Live Trading)    │
    │ - Amount: $1000                     │
    │ - Direction: UP                     │
    │ - Duration: 60s (11.5% profit)      │
    └─────────┬───────────────────────────┘
              │
              ↓ (POST /api/user/trades)
    API fetches trade mode for USER_123
              │
              ↓
    Result: WIN (mode='win')
    Profit: $1000 × 1.115 = $1,115
              │
              ├─ Deduct amount from balance
              ├─ Record trade in database
              └─ Apply profit to balance
              │
              ↓
    Balance updated in database
              │
              ↓ (Auto-refresh every 5s)
    ┌──────────────────────────────────┐
    │   Home Dashboard                 │
    │   Balance: Previous + Profit     │
    │   Shows real-time stats          │
    └──────────────────────────────────┘
```

### 4. API Endpoints

#### Trade Control APIs

**POST /api/admin/trade-control**
```json
{
  "userId": "user123",
  "mode": "win"  // or "lose" or "auto"
}
```
Response:
```json
{
  "success": true,
  "stored": "file",
  "mode": "win"
}
```

**GET /api/admin/trade-control?userId=user123**
Response:
```json
{
  "mode": "win",
  "found": true
}
```

#### User Trading APIs

**POST /api/user/trades**
Creates a new trade, checks trade control mode
```json
{
  "pair": "BTC",
  "market": "Crypto",
  "direction": "up",
  "amount": 1000,
  "duration": 60,
  "entryPrice": 67562.00,
  "exitPrice": 67562.00,
  "accountType": "live"
}
```

**GET /api/user/trades**
Fetches all trades for the user

**GET /api/user/trading-accounts?type=live**
Fetches live trading account with balance

### 5. Storage Mechanism

#### File System Storage
- Location: `.trade-control-store.json` in project root
- Format: JSON with userId as key, mode as value
- Example:
```json
{
  "user-abc-123": "win",
  "user-def-456": "lose",
  "user-ghi-789": "auto"
}
```

#### Memory Cache
- Used as fallback when file system fails
- Exists per server instance
- Lost on server restart (Vercel serverless)
- Synced with file system on writes

#### Database Storage (Supabase)
- Trades table: stores all trade records
- Trading accounts table: stores balance per account
- User data synced via Supabase Auth

### 6. How to Test

#### Step 1: Set Trade Control
1. Go to `/admin/trades`
2. Click WIN for Demo User
3. Verify success message appears

#### Step 2: Verify Persistence
1. Browser DevTools → Console
2. Look for: `"Verified trade mode is now: win"`
3. If persisted correctly, mode stays WIN

#### Step 3: Place Trade
1. Go to `/dashboard/trade`
2. Select BTC, UP direction
3. Enter amount, click UP button
4. Watch countdown timer
5. Trade should result in WIN

#### Step 4: Verify Balance Update
1. Go to `/dashboard/home`
2. Check balance increased by profit amount
3. Check Total P&L updated

#### Step 5: Test AUTO Mode
1. Set Demo User to AUTO mode
2. Place 5-10 trades
3. Verify ~50% are wins, ~50% are losses
4. Check balance reflects random outcomes

### 7. Troubleshooting

#### Trade Control Not Persisting

**Problem**: Admin sets WIN, but after page refresh, shows AUTO

**Solution**:
1. Check if verification log appears: `"Verified trade mode is now: win"`
2. If missing, file system write may have failed
3. Check memory cache is being used (console logs)
4. Verify `.trade-control-store.json` file exists

**Console Logs to Watch**:
```
[v0] Set trade mode in memory cache for user USER_ID to win
[v0] Successfully saved trade control store to file
[v0] Verified trade mode is now: win
```

#### Balance Not Updating

**Problem**: Trade completes but balance doesn't change

**Solution**:
1. Check database connectivity
2. Verify trade was created: Check `/api/user/trades` response
3. Check balance update request succeeded
4. Wait 5 seconds for dashboard refresh
5. Manual refresh of page shows updated balance

**Console Logs to Watch**:
```
[v0] Trade completed: { result: 'win', profitLoss: 115 }
[v0] Balance updated successfully: { balance: 1115, ... }
```

#### Trades Not Closing

**Problem**: Trade countdown reaches 0 but doesn't complete

**Solution**:
1. Check `completeTrade` function is called
2. Verify trade status updates to 'closed'
3. Check exit_price is recorded
4. Verify balance update request

**Console Logs to Watch**:
```
[v0] Triggering trade completion at countdown 0
[v0] Completing trade: { pair: 'BTC', direction: 'up' }
[v0] Balance update: from 10000 to 10115 (profit/loss: 115)
```

### 8. Performance Considerations

- **Admin page**: Fetches users on load, no auto-refresh (reduced API calls)
- **Home dashboard**: Refreshes every 5 seconds (balances responsiveness)
- **Trade page**: Fetches balance every 3 seconds when not trading
- **Memory cache**: Reduces database hits on file read failures
- **Dual storage**: File + memory ensures data persistence

### 9. Future Enhancements

- [ ] WebSocket support for real-time balance updates
- [ ] Historical trade control changes audit log
- [ ] Trade control schedules (auto for weekdays, win for weekends)
- [ ] Per-duration trade control (different modes for different timeframes)
- [ ] Trade statistics dashboard for admins
- [ ] User notification on trade control changes

---

**Last Updated**: February 22, 2026
**System Status**: ✅ Fully Integrated and Working
