## BUG FIX ARCHITECTURE DIAGRAMS

### Bug #1: Trade Profit Double-Counting Issue

#### BEFORE (Buggy Flow)
```
┌─ User Deposit: $1000
│
├─ Trade 1 (exit): +$35 profit → status='pending'
├─ Trade 2 (exit): +$35 profit → status='pending'  
├─ Trade 3 (exit): +$35 profit → status='pending'
└─ Trade 4 (exit): +$35 profit → status='pending'

FIRST PUT /api/user/trades call:
├─ Count pending trades: 35+35+35+35 = $140 ✓
├─ Update balance: 1000 + 140 = 1140 ✓
├─ Mark ALL as closed: status='closed'
└─ Result: Balance = $1140 ✓

SECOND PUT /api/user/trades call (if called again):
├─ Look for pending trades: NONE (all marked closed) ✗
├─ Count profit: $0 ✗
├─ Update balance: 1140 + 0 = 1140 (but user sees $1070)
└─ Result: Broken idempotency ✗

ACTUAL USER SEES:
Dashboard balance jumps: 1000 → 1070 ❌ (only $70 added)
```

#### AFTER (Fixed Flow)
```
┌─ User Deposit: $1000
│
├─ Trade 1 (exit): +$35 profit → status='pending', updated_at=NOW
├─ Trade 2 (exit): +$35 profit → status='pending', updated_at=NOW  
├─ Trade 3 (exit): +$35 profit → status='pending', updated_at=NOW
└─ Trade 4 (exit): +$35 profit → status='pending', updated_at=NOW

FIRST PUT /api/user/trades call:
├─ Account.last_balance_update = null
├─ Check: isCompleted=YES, status='pending', updated_at > null=YES
├─ Count all 4 trades: 35+35+35+35 = $140 ✓
├─ Update balance: 1000 + 140 = 1140 ✓
├─ Set last_balance_update = NOW ← KEY CHANGE
├─ Mark trades as closed
└─ Result: Balance = $1140 ✓

SECOND PUT /api/user/trades call (if called again):
├─ Account.last_balance_update = NOW (from first call)
├─ Check new trades: created_at > last_balance_update = NO
├─ Count profit: $0 (correct - no new trades)
├─ Update balance: 1140 + 0 = 1140 ✓
└─ Result: Idempotent ✓

ACTUAL USER SEES:
Dashboard balance: 1000 → 1140 ✅ (all $140 added)
```

---

### Bug #2: Withdrawal Admin Visibility Issue

#### BEFORE (Buggy - RLS Blocks Admin)
```
┌─ User A makes withdrawal: $500
│  ├─ Stored in DB: withdrawals[{user_id: 'user_a', amount: 500, status: 'pending'}]
│  └─ User A's transaction page shows: "Pending $500" ✓
│
├─ Admin logs in and visits: /admin/withdrawals
│  ├─ Calls: GET /api/admin/withdrawals
│  ├─ Code: const supabase = await createClient()
│  │         // Uses ANON_KEY (respects RLS)
│  │         .select('*').from('withdrawals')
│  ├─ RLS Policy kicks in:
│  │   "WHERE user_id = auth.uid()"
│  │   Admin's uid ≠ user_a's uid
│  │   ✗ ROW BLOCKED BY RLS POLICY
│  ├─ Result: Empty list returned
│  └─ Admin page shows: "No requests found" ❌
│
└─ System State:
   User sees: Pending $500 ✓
   Admin sees: Nothing ❌
   Mismatch!
```

#### AFTER (Fixed - Admin Client Bypasses RLS)
```
┌─ User A makes withdrawal: $500
│  ├─ Stored in DB: withdrawals[{user_id: 'user_a', amount: 500, status: 'pending'}]
│  └─ User A's transaction page shows: "Pending $500" ✓
│
├─ Admin logs in and visits: /admin/withdrawals
│  ├─ Calls: GET /api/admin/withdrawals
│  ├─ Code: const adminSupabase = await createAdminClient()
│  │         // Uses SERVICE_ROLE_KEY (bypasses RLS)
│  │         .select('*').from('withdrawals')
│  ├─ Admin client:
│  │   Has SERVICE_ROLE_KEY = Superuser privileges
│  │   ✓ RLS POLICIES BYPASSED
│  │   Can read ANY row from ANY user
│  ├─ Result: All withdrawals returned
│  └─ Admin page shows: "1 Pending - $500" ✅
│
└─ System State:
   User sees: Pending $500 ✓
   Admin sees: Pending $500 ✓
   Synchronized! ✅

SECURITY MAINTAINED:
Regular endpoint /api/user/withdrawals still uses createClient()
  ↓ Still uses ANON_KEY
  ↓ Still respects RLS
  ↓ User A can ONLY see own withdrawals ✓
```

---

### Client Types Comparison

```
┌─ Regular User Endpoint ────────────────────────┐
│                                                │
│ createClient() + ANON_KEY                      │
│    ↓                                           │
│    RLS Active                                  │
│    ↓                                           │
│    Can only access OWN rows                    │
│                                                │
│ Examples:                                      │
│ • /api/user/withdrawals                       │
│ • /api/user/trades                            │
│ • /api/user/transactions                      │
│                                                │
└────────────────────────────────────────────────┘

┌─ Admin Endpoint ───────────────────────────────┐
│                                                │
│ createAdminClient() + SERVICE_ROLE_KEY         │
│    ↓                                           │
│    RLS Bypassed                                │
│    ↓                                           │
│    Full database access (for admin only)       │
│                                                │
│ Examples:                                      │
│ • /api/admin/withdrawals ← Fixed here          │
│ • /api/admin/users                            │
│ • /api/admin/trades                           │
│                                                │
└────────────────────────────────────────────────┘
```

---

### Profit Calculation Logic (Detailed)

```
FOR EACH COMPLETED TRADE:

    Check 1: Has trade exited?
    ┌─ exit_time ≤ current_time
    └─ YES (exit happened)

    Check 2: Is trade still pending?  
    ┌─ status == 'pending'
    └─ YES (not yet settled)

    Check 3: Is trade newer than last balance update?
    ┌─ updated_at > last_balance_update
    ├─ If last_balance_update is NULL → YES (count all trades)
    ├─ If last_balance_update is set → Only count newer trades
    └─ YES (trade created after last update)

    ALL 3 CHECKS PASS? 
    └─ YES → ADD profit_loss to total
       NO  → SKIP this trade (prevents double-counting)
```

---

### Data Flow Diagrams

#### Profit Calculation Data Flow
```
PUT /api/user/trades
    ↓
Get trades (filter by user_id)
    ↓
Get accounts (filter by user_id, include last_balance_update)
    ↓
For each account:
    ├─ Filter trades by account_id
    ├─ For each trade:
    │   ├─ Check: completed? ✓
    │   ├─ Check: pending? ✓
    │   ├─ Check: newer than last_balance_update? ✓
    │   └─ If YES to all: add to profit_sum
    ├─ If profit_sum ≠ 0:
    │   ├─ Update account balance
    │   ├─ Update last_balance_update = NOW ← KEY: prevents re-processing
    │   └─ Mark trades as closed
    └─ Return success
```

#### Withdrawal Retrieval Data Flow
```
GET /api/admin/withdrawals
    ↓
Create adminSupabase client ← KEY: bypasses RLS
    ↓
Query: SELECT * FROM withdrawals
       WHERE (no RLS restrictions with admin client)
    ↓
Returns ALL withdrawals from ALL users
    ↓
Admin can see and approve/reject
```

---

### Timeline: How Idempotency Works

```
Timeline of PUT /api/user/trades calls

T=0 (First call):
├─ last_balance_update = null
├─ Trades: [T1(+35), T2(+35), T3(+35), T4(+35)]
├─ Count: 35+35+35+35 = 140 ✓
├─ Update: balance 1000→1140, last_balance_update=T0
└─ Result: ✓ All profits counted once

T=5 (Called again - no new trades):
├─ last_balance_update = T0
├─ Trades: [T1(closed), T2(closed), T3(closed), T4(closed)]
├─ Count: 0 (no trades created after T0) ✓
├─ Update: balance stays 1140, last_balance_update=T5
└─ Result: ✓ No double-counting

T=10 (New trade arrives):
├─ last_balance_update = T5
├─ Trades: [T1(closed), T2(closed), T3(closed), T4(closed), T5(+50)]
├─ Count: 50 (T5 created after T5? NO)
│          Actual: T5 created at T8
│          T8 > T5? YES ✓
├─ Count: 50 ✓
├─ Update: balance 1140→1190, last_balance_update=T10
└─ Result: ✓ Only new trade counted
```

---

## Visual Summary

```
BUG #1: Missing 50% of Profits
───────────────────────────────

Before Fix:
┌─────────┐
│$1,070   │  ← Only $70 added (missing $70)
│Balance  │
└─────────┘

After Fix:
┌─────────┐
│$1,140   │  ← All $140 added correctly
│Balance  │
└─────────┘

Key: Added last_balance_update tracking for idempotency


BUG #2: Withdrawal Not in Admin Panel
──────────────────────────────────────

Before Fix:
User sees:        Admin sees:
┌────────┐       ┌────────┐
│$500    │  ╳╳╳  │  NO    │
│Pending │       │ Pending│
└────────┘       └────────┘

After Fix:
User sees:        Admin sees:
┌────────┐       ┌────────┐
│$500    │  ✓✓✓  │ 1 of 1 │
│Pending │       │ Pending│
└────────┘       └────────┘

Key: Changed from createClient() to createAdminClient()
