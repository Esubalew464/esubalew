# Withdrawal & Phone Number Fixes - Complete Guide

## Issues Fixed

### 1. **Withdrawal Address Error**
**Problem**: "Could not find the 'address' column of 'withdrawals' in the schema cache"

**Root Cause**: The withdrawals table was missing the `address` column. The API was trying to populate both `wallet_address` and `address` but only `wallet_address` existed.

**Fix Applied**:
- Added `address` column to withdrawals table
- Added `coin` and `network` columns for better tracking
- Updated withdrawals API to properly set both fields

### 2. **Withdrawal Transactions Not Showing**
**Problem**: When admin approves a withdrawal, it's not appearing in the user's transaction list.

**Root Cause**: Transaction records weren't being created reliably when admin approved withdrawals.

**Fixes Applied**:
- Enhanced transaction creation in admin withdrawals API with better error logging
- Added `wallet_address` and `network` columns to transactions table
- Improved transaction creation to include all required fields

### 3. **Phone Number Field Missing**
**Problem**: Admin users page doesn't show phone numbers.

**Root Cause**: The users table didn't have phone number support and the admin UI didn't include it.

**Fixes Applied**:
- Added `phone_number` and `phone_verified` columns to users table
- Updated admin users API to fetch and return phone numbers
- Added phone number field to admin user details modal

---

## Step-by-Step Deployment

### Step 1: Apply SQL Migration in Supabase (10 minutes)

1. **Go to Supabase Dashboard** → Your Project → **SQL Editor**
2. Click **New Query**
3. **Copy entire content** from:
   ```
   scripts/026_add_missing_withdrawal_and_phone_fields.sql
   ```
4. **Paste into SQL Editor**
5. Click **Run** (green button)
6. You should see **"Query executed successfully"**

**What this does:**
- Adds missing columns to withdrawals table
- Adds phone number support to users table
- Creates necessary indexes for performance
- Updates RLS policies

### Step 2: Deploy Code to Vercel

**Option A: Using Publish Button (Easiest)**
1. Click **Publish** button (top right of v0 chat)
2. Select your Vercel project: **v0-transactiondataupdate**
3. Click **Publish to Vercel**
4. Wait 1-2 minutes for deployment

**Option B: Manual Upload**
1. Click three dots (⋯) → **Download ZIP**
2. Go to Vercel Dashboard
3. Upload files or push via git

### Step 3: Test All Three Fixes

#### Test Withdrawal Address Fix
1. Go to Dashboard → **Withdraw**
2. Fill in withdrawal form:
   - Address: `0xYourEthereumAddress` (or other crypto address)
   - Amount: $500
   - Network: Select one
3. Click **Submit Withdrawal**
4. **Expected**: No "address column" error, form submits successfully

#### Test Withdrawal Transactions
1. Go to Admin → **Withdrawals**
2. Find a pending withdrawal
3. Click **Approve**
4. Switch to that user's dashboard → **Transactions**
5. **Expected**: New withdrawal transaction appears in list with:
   - Type: "Withdrawal"
   - Amount: Correct amount
   - Status: "Completed"
   - Date: Current date

#### Test Phone Number Field
1. Go to Admin → **Users**
2. Click eye icon next to any user
3. Scroll down in User Details modal
4. **Expected**: Phone number field visible (may be empty if not set yet)

---

## Verification Checklist

After deployment, verify everything:

| Feature | Expected | Status |
|---------|----------|--------|
| **Withdrawal Form** | No address error | ☐ |
| **Withdrawal Submit** | Form submits cleanly | ☐ |
| **Admin Approval** | Can approve withdrawals | ☐ |
| **User Transactions** | Withdrawal shows in list | ☐ |
| **Phone Field** | Visible in admin modal | ☐ |
| **Admin Balance Control** | Still working | ☐ |

---

## If Something Doesn't Work

### 1. Check Browser Console (Press F12)
- Go to Dashboard → Withdraw
- Try to submit
- Check Console tab for `[v0]` debug messages

### 2. Check Supabase Logs
- Supabase Dashboard → **Logs**
- Look for errors related to withdrawals

### 3. Common Issues

**"Column address not found" error still appears:**
- SQL migration didn't run successfully
- Go back to Supabase SQL Editor and run the migration again
- Make sure you clicked **Run** (green button)

**Transactions not showing after approval:**
- Check admin withdrawals API logs
- Make sure transactions table exists (it should be created automatically)
- Verify user_id matches in transactions table

**Phone number field is blank:**
- This is normal if users haven't set phone numbers yet
- It will populate once phone data is added

---

## Files Changed

### Code Changes (3 files)
1. `app/api/withdrawals/route.ts` - Fixed address field handling
2. `app/api/admin/withdrawals/route.ts` - Improved transaction creation
3. `app/api/admin/users/route.ts` - Added phone number support
4. `app/admin/users/page.tsx` - UI for phone number field

### Database (1 SQL file)
1. `scripts/026_add_missing_withdrawal_and_phone_fields.sql` - Schema updates

---

## Quick Reference

**Withdrawals Flow:**
```
User submits → Stored in "pending" status → 
Admin approves → Balance deducted → 
Transaction record created → Shows in user's transactions
```

**Phone Number Storage:**
```
Public.users table → phone_number column → 
Admin API fetches it → Shows in modal
```

---

## Support

If you encounter issues:
1. Check console logs first (F12 → Console)
2. Verify SQL migration ran successfully
3. Ensure code is deployed (check Vercel Deployments)
4. Contact support with error message from console
