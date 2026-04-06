# Database Schema - Data Relationships

## Entity Relationship Diagram (ERD)

```
                           ┌─────────────────────┐
                           │    auth.users       │
                           │  (Supabase Built-in)│
                           │─────────────────────│
                           │ id (UUID) PRIMARY   │
                           │ email               │
                           │ password (hashed)   │
                           │ created_at          │
                           └──────────┬──────────┘
                                      │
                    ┌─────────────────┼─────────────────┐
                    │                 │                 │
                    ▼                 ▼                 ▼
          ┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
          │      users       │ │  chat_threads    │ │ two_factor_auth  │
          │──────────────────│ │──────────────────│ │──────────────────│
          │ id (FK)          │ │ id (PK)          │ │ id (PK)          │
          │ username (U)     │ │ user_id (FK) ──┐ │ user_id (FK) ──┐ │
          │ fund_password    │ │ user_name       │ │ is_enabled      │ │
          │ email (U)        │ │ user_email      │ │ created_at      │ │
          │ phone            │ │ last_message    │ │ updated_at      │ │
          │ is_admin         │ │ last_timestamp  │ │ UNIQUE(user_id) │ │
          │ created_at       │ │ unread_count    │ │                 │ │
          │ updated_at       │ │ created_at      │ └────────┬────────┘ │
          │ PK: id           │ │ UNIQUE(user_id) │         │          │
          │ FK: auth.users   │ └────────┬────────┘         │          │
          └────────┬─────────┘         │              ┌────▼────────┐ │
                   │                   │              │two_factor_  │ │
                   │                   │              │    codes    │ │
              ┌────┴────────┐          │              │─────────────│ │
              │             │          │              │ id (PK)     │ │
              ▼             ▼          ▼              │ user_id(FK)─┘ │
    ┌──────────────────┐ ┌──────────────────┐        │ code        │
    │trading_accounts  │ │  chat_messages   │        │ expires_at  │
    │──────────────────│ │──────────────────│        │ used        │
    │ id (PK)          │ │ id (PK)          │        │ used_at     │
    │ user_id (FK)     │ │ thread_id (FK) ─┼────┐   │ created_at  │
    │ account_type (U) │ │ user_id (FK) ───┼──┐ │   └─────────────┘
    │ balance          │ │ role             │  │ │
    │ initial_balance  │ │ content          │  │ │
    │ equity           │ │ image_url        │  │ │
    │ margin_used      │ │ read             │  │ │
    │ free_margin      │ │ created_at       │  │ │
    │ profit_loss      │ │ FK: thread_id ──┘  │ │
    │ updated_at       │ │ FK: user_id ──┐    │ │
    │ UNIQUE(uid,type) │ │               │    │ │
    └────────┬─────────┘ └──────────────────┘  │ │
             │                                  │ │
         ┌───┴─────────────┬───────────────────┘ │
         │                 │                     │
         ▼                 ▼                     │
    ┌──────────────────┐ ┌──────────────────┐   │
    │     trades       │ │  transactions    │   │
    │──────────────────│ │──────────────────│   │
    │ id (PK)          │ │ id (PK)          │   │
    │ user_id (FK)     │ │ user_id (FK) ────┘   │
    │ account_id (FK)──┼→│ account_id (FK)      │
    │ symbol           │ │ type                 │
    │ type (B|S)       │ │ amount               │
    │ entry_price      │ │ status               │
    │ current_price    │ │ created_at           │
    │ quantity         │ │ updated_at           │
    │ entry_time       │ └──────────────────┘   │
    │ exit_time        │                        │
    │ profit_loss      │        ┌───────────────┘
    │ payout           │        │
    │ status           │        ▼
    │ created_at       │    ┌──────────────────┐
    │ updated_at       │    │  user_trade_     │
    └──────────────────┘    │     control      │
                            │──────────────────│
                            │ id (PK)          │
                            │ user_id (FK)     │
                            │ trades_enabled   │
                            │ updated_at       │
                            │ UNIQUE(user_id)  │
                            └──────────────────┘


    ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
    │  withdrawals     │  │    deposits      │  │ admin_trade_     │
    │──────────────────│  │──────────────────│  │    controls      │
    │ id (PK)          │  │ id (PK)          │  │──────────────────│
    │ user_id (FK)     │  │ user_id (FK)     │  │ id (PK)          │
    │ account_id (FK)  │  │ account_id (FK)  │  │ admin_id (FK)    │
    │ amount           │  │ amount           │  │ target_user(FK)  │
    │ status           │  │ status           │  │ trade_id (FK)    │
    │ wallet_address   │  │ proof_url        │  │ action           │
    │ coin             │  │ requested_at     │  │ details (JSON)   │
    │ network          │  │ verified_at      │  │ executed_at      │
    │ phone            │  │ notes            │  │ created_at       │
    │ requested_at     │  │ created_at       │  └──────────────────┘
    │ processed_at     │  └──────────────────┘
    │ notes            │
    └──────────────────┘

Key:
PK = Primary Key
FK = Foreign Key
U  = Unique Constraint
B|S = Buy or Sell
→ = References
```

---

## Table Relationships Summary

### User Profile Chain
```
auth.users (Supabase)
    ↓ (1-to-1)
users
    ├─↓ (1-to-many)
    │  trading_accounts
    │      ├─↓ (1-to-many)
    │      │  trades
    │      │  transactions
    │      │  withdrawals
    │      │  deposits
    │      └─↓ (1-to-1)
    │         user_trade_control
    │
    ├─↓ (1-to-many)
    │  chat_threads
    │      ↓ (1-to-many)
    │      chat_messages
    │
    ├─↓ (1-to-1)
    │  two_factor_auth
    │      ↓ (1-to-many)
    │      two_factor_codes
    │
    └─↓ (1-to-many)
       transactions
```

---

## Data Flow Examples

### Example 1: User Trading
```
1. User registers
   auth.users (created) → users table (entry created)

2. User creates account
   trading_accounts (new record)
   - user_id → users.id
   - account_type = 'demo'
   - balance = 10000.00

3. User makes trade
   trades (new record)
   - user_id → users.id
   - account_id → trading_accounts.id
   - symbol = 'BTC'
   - type = 'buy'
   - status = 'open'

4. Trade closes
   trades (updated)
   - status → 'closed'
   - exit_time = NOW()
   - profit_loss = calculated
   - payout = calculated

5. Transaction logged
   transactions (new record)
   - user_id → users.id
   - account_id → trading_accounts.id
   - type = 'trade_profit' or 'trade_loss'
   - amount = profit_loss value
```

### Example 2: User Withdrawal
```
1. User requests withdrawal
   withdrawals (new record)
   - user_id → users.id
   - account_id → trading_accounts.id
   - amount = requested amount
   - status = 'pending'
   - wallet_address = user provided
   - requested_at = NOW()

2. Admin approves
   withdrawals (updated)
   - status → 'approved'

3. Admin processes
   withdrawals (updated)
   - status → 'completed'
   - processed_at = NOW()

4. Balance updated
   trading_accounts (updated)
   - balance -= amount

5. Transaction recorded
   transactions (new record)
   - type = 'withdrawal'
   - amount = withdrawal amount
   - status = 'completed'
   - reference_id = withdrawals.id
```

### Example 3: 2FA Setup
```
1. User enables 2FA
   two_factor_auth (created/updated)
   - user_id → users.id
   - is_enabled = TRUE

2. User logs in
   two_factor_codes (created)
   - user_id → users.id
   - code = '123456' (random)
   - expires_at = NOW() + 10 minutes
   - used = FALSE

3. User enters code
   two_factor_codes (updated)
   - used = TRUE
   - used_at = NOW()

4. User logged in
   auth session created with JWT
```

---

## Query Examples by Use Case

### Get User's Trading Accounts
```sql
SELECT ta.*
FROM trading_accounts ta
WHERE ta.user_id = current_user_id
ORDER BY ta.created_at DESC;
```

### Get User's Open Trades
```sql
SELECT t.*, ta.account_type
FROM trades t
JOIN trading_accounts ta ON t.account_id = ta.id
WHERE t.user_id = current_user_id
AND t.status = 'open'
ORDER BY t.entry_time DESC;
```

### Get User's Transaction History
```sql
SELECT *
FROM transactions
WHERE user_id = current_user_id
ORDER BY created_at DESC
LIMIT 50;
```

### Get Chat Thread Messages
```sql
SELECT cm.*
FROM chat_messages cm
WHERE cm.thread_id = thread_id
ORDER BY cm.created_at ASC;
```

### Admin: View All Active Trades
```sql
SELECT t.*, u.username, ta.account_type, ta.balance
FROM trades t
JOIN users u ON t.user_id = u.id
JOIN trading_accounts ta ON t.account_id = ta.id
WHERE t.status = 'open'
ORDER BY t.entry_time DESC;
```

---

## Constraints & Rules

### Unique Constraints
- users.username - Can't have duplicate usernames
- users.email - Can't have duplicate emails
- trading_accounts(user_id, account_type) - Only one demo and one live per user
- chat_threads.user_id - One thread per user
- two_factor_auth.user_id - One 2FA record per user
- user_trade_control.user_id - One control record per user

### Check Constraints
- trades.type IN ('buy', 'sell')
- trades.status IN ('open', 'closed', 'pending')
- trading_accounts.account_type IN ('demo', 'live')
- transactions.type IN ('deposit', 'withdrawal', 'trade_profit', 'trade_loss', 'transfer')
- chat_messages.role IN ('user', 'admin', 'support')

### Cascade Deletes
When a user is deleted (auth.users):
- All trading_accounts deleted
- All trades deleted
- All transactions deleted
- All withdrawals/deposits deleted
- All chat data deleted
- All 2FA data deleted

---

## Indexes for Performance

```
Users Indexes:
  - idx_users_username (username)
  - idx_users_email (email)
  - idx_users_is_admin (is_admin)

Trading Indexes:
  - idx_trading_accounts_user_id (user_id)
  - idx_trades_user_id (user_id)
  - idx_trades_account_id (account_id)
  - idx_trades_status (status)
  - idx_trades_symbol (symbol)
  - idx_trades_created_at (created_at DESC)

Transaction Indexes:
  - idx_transactions_user_id (user_id)
  - idx_transactions_account_id (account_id)
  - idx_transactions_type (type)

Financial Indexes:
  - idx_withdrawals_user_id (user_id)
  - idx_withdrawals_status (status)
  - idx_deposits_user_id (user_id)
  - idx_deposits_status (status)

Chat Indexes:
  - idx_chat_threads_user_id (user_id)
  - idx_chat_messages_thread_id (thread_id)
  - idx_chat_messages_created_at (created_at DESC)

2FA Indexes:
  - idx_two_factor_auth_user_id (user_id)
  - idx_two_factor_codes_user_id (user_id)
  - idx_two_factor_codes_expires_at (expires_at)
```

These indexes ensure fast queries for common access patterns.
