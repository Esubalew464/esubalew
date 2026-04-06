## Transaction Records Not Showing - FIX

### Problem
When admin deposits funds to a user, the balance is updated but no transaction record appears in the Transactions page.

### Root Cause
Two issues were found:

1. **Missing Columns**: The `transactions` table was missing `method` and `currency` columns that the code tries to insert
2. **RLS Policy Too Restrictive**: The row-level security policy prevented service role from inserting admin transactions

### Solution - 3 SQL Scripts to Run

#### Step 1: Add Missing Columns
Open `/scripts/004_add_transaction_columns.sql` and run it in Supabase SQL Editor:
```sql
ALTER TABLE public.transactions
ADD COLUMN IF NOT EXISTS method TEXT DEFAULT 'crypto',
ADD COLUMN IF NOT EXISTS currency TEXT DEFAULT 'USD';
```

#### Step 2: Fix RLS Policies
Open `/scripts/005_fix_transactions_rls.sql` and run it:
- Adds admin bypass policy
- Allows service role to insert transactions
- Maintains user-level security

#### Step 3: Test
1. Go back to admin dashboard
2. Make another test deposit: $100
3. Go to user → Transactions
4. Should now see the transaction record with:
   - Type: Deposit
   - Amount: $100
   - Status: Completed
   - Method: crypto
   - Currency: USD

### After Running Scripts

The transaction insertion code in `/app/api/admin/balance/route.ts` will now succeed because:
1. ✓ All required columns exist in `transactions` table
2. ✓ RLS policies allow admin inserts
3. ✓ Service role key can bypass restrictions

### Files Modified
- `/scripts/004_add_transaction_columns.sql` - NEW
- `/scripts/005_fix_transactions_rls.sql` - NEW
- No application code changes needed (fix was database-side)

### Expected Result
After running the 2 SQL scripts and making another deposit, the Transactions page will show:
- Total Deposits: Updated amount
- Transaction list: Shows all deposits with timestamps
- Auto-refresh: Every 2 seconds to see new transactions immediately
