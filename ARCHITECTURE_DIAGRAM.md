# System Architecture Diagram

## High-Level Architecture

```
┌────────────────────────────────────────────────────────────────────┐
│                    BITTRADING PLATFORM                             │
│                   Admin Controls Live Trading                       │
└────────────────────────────────────────────────────────────────────┘

                            ┌─────────────────┐
                            │  Admin Portal   │
                            │ /admin/trades   │
                            └────────┬────────┘
                                     │
                                     │ WIN/LOSE/AUTO
                                     ↓
                    ┌────────────────────────────────┐
                    │  Trade Control Store           │
                    │  .trade-control-store.json     │
                    │  (File System + Memory Cache)  │
                    │  { userId: "mode" }            │
                    └────────────────────────────────┘
                            │              ↑
                            │ Persists     │ Retrieves
                            │              │
                ┌───────────┴──────────────┴─────────────┐
                │                                        │
                ↓                                        ↓
        ┌──────────────────┐              ┌──────────────────┐
        │  File System     │              │  Memory Cache    │
        │  /root/.trade-   │              │  Volatile Store  │
        │  control-store   │              │  (Fallback)      │
        └──────────────────┘              └──────────────────┘
                
                            ↑
                            │ getTradeMode(userId)
                            │
        ┌───────────────────┴───────────────────┐
        │                                       │
        ↓                                       ↓
┌─────────────────────────────┐    ┌─────────────────────────────┐
│  LIVE TRADING PAGE          │    │  HOME DASHBOARD             │
│  /dashboard/trade           │    │  /dashboard/home            │
│                             │    │                             │
│  1. User Places Trade       │    │  Shows Live Balance         │
│  2. API Checks Mode         │    │  Fetches every 5 seconds    │
│  3. Result Applied          │    │  From: trading_accounts db  │
│  4. Balance Updated         │    │                             │
└──────────────┬──────────────┘    └──────────────┬──────────────┘
               │                                   │
               │ POST /api/user/trades            │ GET /api/user/trading-accounts
               │ Creates trade                    │ Gets balance
               │ Deducts amount                   │
               │ Applies mode result              │
               ↓                                   ↓
    ┌──────────────────────────┐    ┌──────────────────────────┐
    │  Supabase Database       │    │  Supabase Database       │
    │  trades table            │    │  trading_accounts table  │
    │  - id                    │    │  - id                    │
    │  - user_id               │    │  - user_id               │
    │  - symbol                │    │  - balance               │
    │  - quantity              │    │  - account_type: 'live'  │
    │  - entry_price           │    │  - created_at            │
    │  - current_price         │    │  - updated_at            │
    │  - profit_loss           │    │                          │
    │  - status (pending/      │    │                          │
    │    closed)               │    │                          │
    │  - created_at            │    │  ↓ Updates on every      │
    │  - exit_time             │    │    trade completion      │
    └──────────────────────────┘    └──────────────────────────┘
```

## Data Flow: Admin Setting WIN

```
                      Admin UI
                    /admin/trades
                          │
                          │ Click: WIN button
                          ↓
                    ┌──────────────┐
                    │ Optimistic   │
                    │ UI Update    │ (Immediate)
                    └──────────────┘
                          │
                          │ POST /api/admin/trade-control
                          ↓
                    ┌──────────────────────┐
                    │ API Handler          │
                    │ /api/admin/trade-    │
                    │ control (POST)       │
                    └──────────────┬───────┘
                                   │
                    ┌──────────────┴──────────────┐
                    │                             │
                    ↓                             ↓
            ┌──────────────┐           ┌──────────────┐
            │ File System  │           │ Memory Cache │
            │ Write        │           │ Update       │
            └────────┬─────┘           └────────┬─────┘
                     │                         │
                     └──────────────┬──────────┘
                                    │
                    After 500ms     │
                                    ↓
                    ┌──────────────────────────┐
                    │ Verification GET Request │
                    │ /api/admin/trade-control │
                    │ ?userId=USER_ID          │
                    └──────────────┬───────────┘
                                   │
                                   ↓
                    ┌──────────────────────────┐
                    │ Confirmed: mode = "win"  │
                    │ Success logged to console│
                    │ UI stays at WIN          │
                    └──────────────────────────┘
```

## Data Flow: User Trading with Mode

```
              USER PLACES TRADE
              /dashboard/trade
                     │
                     │ Click UP/DOWN
                     ↓
         ┌──────────────────────┐
         │ Deduct amount        │
         │ Balance: 10000 - 100 │
         │ New balance: 9900    │
         └──────────┬───────────┘
                    │
         POST /api/user/trades
         {pair: "BTC", direction: "up", amount: 100}
                    │
                    ↓
         ┌──────────────────────────────┐
         │ API: Trade Creation          │
         │                              │
         │ 1. Get user ID from auth     │
         │ 2. Get trading account       │
         │ 3. Check balance             │
         │ 4. Calculate exit_time       │
         │ 5. Calculate profit % by     │
         │    duration (11.5% for 60s)  │
         └──────────┬───────────────────┘
                    │
         6. FETCH TRADE MODE
                    │
                    ↓
         ┌──────────────────────────────┐
         │ getTradeMode(user.id)        │
         │ from trade-control-store     │
         │                              │
         │ Result: "win"                │
         └──────────┬───────────────────┘
                    │
         7. DETERMINE TRADE OUTCOME
                    │
         ┌──────────┴──────────┐
         │                     │
         ↓ mode="win"          ↓ mode="lose"
         │                     │
    calculatedResult     calculatedResult
    = "win"               = "loss"
    payout = 100 ×        payout = 0
    (1 + 0.115) = 115.5
    profit = 15.5
         │                     │
         └──────────┬──────────┘
                    │
         8. CREATE TRADE RECORD
                    ↓
         ┌──────────────────────────────┐
         │ INSERT INTO trades           │
         │ {                            │
         │   user_id, account_id,       │
         │   symbol, quantity,          │
         │   entry_price, current_price,│
         │   profit_loss,               │
         │   status: "pending",         │
         │   exit_time: now + 60s       │
         │ }                            │
         └──────────┬───────────────────┘
                    │
         9. UPDATE BALANCE (DEDUCT AMOUNT)
                    │
         ┌──────────┴──────────────────┐
         │ UPDATE trading_accounts     │
         │ SET balance = 9900 - 100 = │
         │ 9800                        │
         └──────────┬───────────────────┘
                    │
         10. TRADE COUNTDOWN RUNS
                    │
         ┌──────────┴───────┐
         │ 60... 59... 58   │
         │ ... 1... 0       │
         └──────────┬───────┘
                    │
         11. TRADE COMPLETES
                    │
         PUT /api/user/trades/{id}
         {status: "closed", exit_price: CURRENT_PRICE}
                    │
                    ↓
         ┌──────────────────────────────┐
         │ UPDATE BALANCE WITH PROFIT   │
         │ IF WIN: balance += 115.5     │
         │ IF LOSE: balance -= 0 (keep) │
         │                              │
         │ New balance = 9800 + 115.5   │
         │ = 9915.5                     │
         └──────────┬───────────────────┘
                    │
         12. DASHBOARD REFRESHES
                    │ (Every 5 seconds)
                    ↓
         ┌──────────────────────────────┐
         │ GET /api/user/trading-       │
         │ accounts?type=live           │
         │                              │
         │ Returns:                     │
         │ {balance: 9915.5, ...}       │
         └──────────┬───────────────────┘
                    │
                    ↓
         ┌──────────────────────────────┐
         │ HOME DASHBOARD UPDATED       │
         │ Shows:                       │
         │ Balance: $9,915.50           │
         │ Total Trades: +1             │
         │ Total P&L: +$115.50          │
         │ Win Rate: 100%               │
         └──────────────────────────────┘
```

## Component Relationships

```
┌─────────────────────────────────────────────────────────────────┐
│                  FRONTEND COMPONENTS                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Admin Page                          User Dashboard             │
│  ┌─────────────────────┐            ┌─────────────────────┐    │
│  │ admin/trades        │            │ dashboard/home      │    │
│  │ - User list         │            │ - Balance display   │    │
│  │ - WIN/LOSE/AUTO     │            │ - Stats cards       │    │
│  │   buttons           │            │ - Quick actions     │    │
│  │ - Success message   │            │ - Market overview   │    │
│  └──────────┬──────────┘            └──────────┬──────────┘    │
│             │                                  │                │
│             │ API: POST               API: GET                 │
│             │ /api/admin/              /api/user/             │
│             │ trade-control            trading-accounts       │
│             │                                  │               │
│  Live Trading Page                           │               │
│  ┌─────────────────────────────────────┐     │               │
│  │ dashboard/trade                      │     │               │
│  │ - Market selector (Crypto/Forex/    │     │               │
│  │   Gold)                              │     │               │
│  │ - Pair selector (BTC/ETH/EUR/GOLD) │     │               │
│  │ - Duration tiers (30s-MEGA)         │     │               │
│  │ - Amount input                       │     │               │
│  │ - UP/DOWN buttons                    │     │               │
│  │ - Active trade countdown             │     │               │
│  │ - Trade result popup                 │     │               │
│  └──────────┬──────────────────────────┘     │               │
│             │                                 │                │
│             └──────────────┬──────────────────┘               │
│                            │                                   │
│        API: POST /api/user/trades                             │
│        (Trade execution with mode check)                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                  BACKEND SERVICES                              │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Trade Control System         Database Services                │
│  ┌──────────────────────┐    ┌──────────────────────┐         │
│  │ trade-control-store  │    │ Supabase             │         │
│  │ - File System        │    │ - Auth (Users)       │         │
│  │ - Memory Cache       │    │ - trading_accounts   │         │
│  │ - Persistence        │    │ - trades             │         │
│  │ - Fallback Logic     │    │ - Real-time updates  │         │
│  └──────────┬───────────┘    └──────────┬───────────┘         │
│             │                           │                      │
│  API Handlers                          │                      │
│  ┌──────────────────────┐    ┌────────┴────────┐            │
│  │ /api/admin/trade-    │    │ All trade/user  │             │
│  │ control (POST/GET)   │    │ data queries    │             │
│  │ - Set mode           │    └─────────────────┘             │
│  │ - Get mode           │                                     │
│  └──────────────────────┘                                    │
│                                                                 │
│  Trade Execution Engine                                        │
│  ┌──────────────────────────────────────────────┐             │
│  │ /api/user/trades (POST/GET/PUT)              │             │
│  │ - Create trade with mode check               │             │
│  │ - Calculate profit based on mode             │             │
│  │ - Update balance                             │             │
│  │ - Close trade                                │             │
│  └──────────────────────────────────────────────┘             │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                  DATA STORAGE                                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  Trade Control Storage      Supabase Database                  │
│  ┌──────────────────────┐    ┌─────────────────────────────┐  │
│  │ .trade-control-      │    │ auth_users                  │  │
│  │ store.json           │    │ - id, email, password_hash  │  │
│  │ {                    │    │                             │  │
│  │   "user-id-1": "win" │    │ trading_accounts            │  │
│  │   "user-id-2": "loss"│    │ - id, user_id, balance,    │  │
│  │   "user-id-3": "auto"│    │   account_type, updated_at │  │
│  │ }                    │    │                             │  │
│  │ + Memory cache       │    │ trades                      │  │
│  │   (Fallback)         │    │ - id, account_id, symbol,  │  │
│  └──────────────────────┘    │   quantity, entry_price,   │  │
│                              │   current_price, profit_   │  │
│                              │   loss, status, exit_time  │  │
│                              └─────────────────────────────┘  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

## Data Refresh Cycles

```
┌──────────────────────────────────────────────────────────────┐
│                    REAL-TIME SYNC                            │
└──────────────────────────────────────────────────────────────┘

Home Dashboard (/dashboard/home)
├─ Refresh every 5 seconds
├─ Fetches: /api/user/trading-accounts?type=live
├─ Updates: Balance, Trades, Win Rate, P&L
└─ User sees live account updates

Live Trading Page (/dashboard/trade)
├─ Balance check every 3 seconds (when NOT trading)
├─ Fetches: /api/user/trading-accounts?type=live
├─ Updates balance display
└─ Immediate update on trade completion

Trade Countdown
├─ Updates every 1 second
├─ Visual countdown display
├─ At 0: Triggers trade completion
├─ Immediate balance update
└─ Shows result for 3 seconds

Admin Page (/admin/trades)
├─ Initial load on page open
├─ No auto-refresh (manual refresh button)
├─ Fetches users on load
├─ Verifies mode 500ms after setting
└─ Shows success for 3 seconds
```

---

**System Architecture Documentation**  
**Last Updated**: February 22, 2026  
**Status**: ✅ COMPLETE AND INTEGRATED
