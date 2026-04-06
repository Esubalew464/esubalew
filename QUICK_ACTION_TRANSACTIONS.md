## IMMEDIATE ACTION - Missing Transactions Fix

### What to Do RIGHT NOW (5 minutes)

1. **Run Script 1:**
   - Go to: https://app.supabase.com → SQL Editor → New Query
   - Open: `/scripts/004_add_transaction_columns.sql`
   - Copy all content → Paste into Supabase → Click **Run**
   - ✓ Wait for success

2. **Run Script 2:**
   - Click: SQL Editor → New Query
   - Open: `/scripts/005_fix_transactions_rls.sql`
   - Copy all content → Paste into Supabase → Click **Run**
   - ✓ Wait for success

3. **Test It:**
   - Go to admin dashboard
   - Deposit: $100 to a user
   - Go to user → Transactions page
   - **You should now see the transaction!** ✓

### Why This Fixes It

- **Column Issue**: Code was trying to insert `method` and `currency` that didn't exist
- **RLS Issue**: Admin transactions were blocked by security policy
- **Now**: Both issues resolved, transactions save automatically

### Files to Check

| File | Purpose |
|------|---------|
| `/scripts/004_add_transaction_columns.sql` | Adds missing columns |
| `/scripts/005_fix_transactions_rls.sql` | Fixes RLS policies |
| `FIX_MISSING_TRANSACTIONS.md` | Detailed explanation |

That's it! Everything else is automatic.
