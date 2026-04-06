# STEP-BY-STEP TEST GUIDE - Bug Fixes

## Test Environment Setup
- Browser: Any (Chrome, Firefox, Safari)
- Network: Should see requests to `/api/user/trades` and `/api/admin/withdrawals`
- Console: Open DevTools (F12) to see `[v0]` debug logs

---

## TEST #1: Trade Profit Calculation Fix (5 minutes)

### Step-by-Step Test Procedure

#### Stage 1: Deposit Funds (1 min)
1. Log in to your user account
2. Go to Dashboard → Home
3. Click "Deposit Funds"
4. Deposit exactly **$1000.00**
5. Confirm deposit completed
   - Expected: Balance shows $1000.00

#### Stage 2: Execute Winning Trades (3 min)
1. Go to Dashboard → Trade
2. Open first trade:
   - Pair: BTC/USD
   - Direction: UP
   - Amount: $500
   - Duration: 30 seconds
   - Click "Place Trade"
   - Wait 30 seconds for auto-complete with +$35 profit
3. Repeat 3 more times (4 total trades, all winning, all +$35)

#### Stage 3: Verify Balance Update (1 min)
1. Go to Dashboard → Home
2. Check balance display
3. **Expected Result:**
   - ✅ Balance: **$1140.00** (not $1070)
   - Shows "Total P&L: +$140.00"
4. **Verify in Console Logs:**
   - Open browser DevTools (F12)
   - Go to Console tab
   - Look for:
   ```
   [v0] Counting profit for trade: [ID] profit: 35
   [v0] Counting profit for trade: [ID] profit: 35
   [v0] Counting profit for trade: [ID] profit: 35
   [v0] Counting profit for trade: [ID] profit: 35
   [v0] Account: [ID] Profit to add: 140
   [v0] Updating account balance - Current: 1000 Adding PnL: 140 New Balance: 1140
   ```

#### If Test Fails:
- ❌ Shows $1070 instead of $1140
- ❌ Missing console logs about "Counting profit"
- 📞 Check: Did profit actually update or still shows as pending?

#### If Test Passes:
- ✅ Shows $1140
- ✅ Console shows all 4 profits counted
- ✅ Shows correct balance update log

---

## TEST #2: Admin Withdrawal Visibility (5 minutes)

### Step-by-Step Test Procedure

#### Stage 1: Create Withdrawal Request (1 min)
1. Log in with regular user account
2. Go to Dashboard → Transactions
3. Look for "Pending Amount: $500.00" at top
4. Or go to Dashboard → Withdraw
5. Request $500 withdrawal
6. Select withdrawal method (ERC20/Ethereum)
7. Confirm withdrawal request
   - Expected: "Withdrawal pending" message

#### Stage 2: Verify User Sees Pending (1 min)
1. Stay in Dashboard → Transactions
2. Look at transaction list
3. Should see:
   - Status: Pending
   - Type: Withdrawal
   - Amount: $500.00

#### Stage 3: Log In as Admin (1 min)
1. Open new tab or incognito window
2. Go to /admin (or admin subdomain if configured)
3. Log in with admin credentials (usually admin@example.com)
4. Should see Admin Control Center

#### Stage 4: Check Admin Withdrawal Panel (1 min)
1. Click "Withdrawals" in left sidebar
2. Should see withdrawal statistics:
   - Pending: 1
   - Approved: 0
   - Rejected: 0
3. Look in the table below for the $500 withdrawal
4. **Expected Result:**
   - ✅ Table shows $500 withdrawal with "Pending" status
   - ✅ User email visible
   - ✅ Network amount shown
   - ✅ Action buttons available (Approve/Reject)
5. **Verify in Console Logs:**
   - Open DevTools (F12) on admin page
   - Go to Console tab
   - Look for:
   ```
   [v0] Fetched withdrawals count: 1
   [v0] Statuses breakdown: {
     pending: 1,
     approved: 0,
     rejected: 0
   }
   ```

#### If Test Fails:
- ❌ Admin page shows "Pending: 0"
- ❌ Withdrawal table is empty
- ❌ No "[v0] Fetched withdrawals count" in console
- 📞 Check: Is admin actually logged in? Is user's withdrawal created?

#### If Test Passes:
- ✅ Admin sees pending withdrawal count: 1
- ✅ Withdrawal appears in table
- ✅ Console shows correct fetch count
- ✅ All withdrawal details visible

#### Stage 5: Admin Approval (Optional, 1 min)
1. Click "Approve" button on the $500 withdrawal
2. Confirm approval
3. Refresh the page
4. Withdrawal should move from "Pending" to "Approved"
5. Return to user account
6. Check transactions - should show "Completed"

---

## TEST #3: Trade Profit Idempotency (Optional, Advanced)

### What This Tests
Ensures profits aren't double-counted if balance update runs twice.

### Step-by-Step Procedure
1. Complete the trades from Test #1 (4 trades = +$140 profit)
2. Verify balance shows $1140
3. Note the time from console log: `Last update: [TIME]`
4. Immediately trigger balance update again by:
   - Refreshing the page, OR
   - Opening a new trade and canceling it, OR
   - Waiting 10 seconds and checking balance again
5. Check console logs
   - Should see: `[v0] Account Profit to add: 0`
   - This means no re-counting happened ✅
6. Verify balance still shows $1140 (not higher)

---

## Test Results Summary Table

| Test | Expected | Your Result | Pass/Fail |
|------|----------|-------------|-----------|
| Test #1 - Balance shows $1140 | $1140.00 | ___ | ___ |
| Test #1 - Console logs profit | 4 entries | ___ | ___ |
| Test #2 - Admin sees withdrawal count | Pending: 1 | ___ | ___ |
| Test #2 - Withdrawal in table | Yes | ___ | ___ |
| Test #2 - Console logs withdrawal fetch | count: 1 | ___ | ___ |
| Test #3 - No double-counting | PnL: 0 on 2nd run | ___ | ___ |

---

## Troubleshooting

### Balance Still Shows $1070
**Possible causes:**
1. Trades not completed yet (wait 30+ seconds after each trade)
2. PUT endpoint not called (check if there's a trigger for balance update)
3. Database hasn't synced yet (try page refresh)

**Solution:**
- Refresh page after each trade completes
- Check browser network tab - see GET request to `/api/user/trades` with PUT method?
- Check server logs for error messages

### Admin Can't See Withdrawal
**Possible causes:**
1. User not logged in as admin
2. Admin account not properly set up
3. Withdrawal not actually created in database

**Solution:**
- Verify login: Check user email in top right = admin@bittrading.com?
- Check user transactions: Does user's withdrawal show as pending?
- Check browser console: Any error messages about "unauthorized"?
- Check network tab: Did POST to `/api/user/withdrawals` succeed (201 status)?

### Console Logs Not Showing
**Possible causes:**
1. DevTools console not open
2. Logs being cleared
3. Code not running through the fixed endpoint

**Solution:**
- Open DevTools: Press F12
- Click "Console" tab
- Look for messages starting with `[v0]`
- If not appearing, refresh page and try again
- Check that code changes are actually deployed

---

## Success Criteria

### ✅ All Tests Pass If:
1. Trade balance shows $1140 (not $1070)
2. All 4 trade profits logged in console
3. Admin sees 1 pending withdrawal
4. Withdrawal visible in admin table
5. Admin can approve/reject withdrawal
6. Console shows correct fetch count

### ⚠️ Partial Success If:
- Trade balance correct BUT console logs missing
- Admin sees withdrawal BUT can't approve it
- Either but not both fixes working

### ❌ Tests Fail If:
- Trade balance still shows $1070
- Admin sees 0 pending withdrawals
- Errors appear in console/network tab

---

## Next Steps After Testing

### If All Tests Pass ✅
- Deploy to production with confidence
- Monitor logs for first few hours
- Keep eye on profit calculations for next 24 hours

### If Tests Fail ❌
1. Check error messages in console
2. Review `/app/api/user/trades/route.ts` for PUT endpoint
3. Review `/app/api/admin/withdrawals/route.ts` line 6 (should use `createAdminClient`)
4. Verify database has necessary columns
5. Contact support if issues persist

---

## Notes

- Each trade completes after its duration (30s, 60s, etc.)
- Balance updates when you visit dashboard after trade completion
- Admin can manually refresh to see latest withdrawals
- All times shown are in UTC timezone
