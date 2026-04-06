## VERIFY TRADE CONTROL PERSISTENCE

### Quick Test (2 minutes)

**Step 1: Set Trade Mode to WIN**
1. Open admin panel
2. Go to "Trade Control" 
3. Click WIN button for any user
4. See green success message

**Step 2: Refresh Browser**
1. Press F5 or Ctrl+R
2. Wait for page to load
3. Check if trade mode still shows WIN

**Step 3: Place a Trade**
1. Switch to user dashboard
2. Place a demo trade
3. Check if trade is WON

**Step 4: Verify Persistence**
1. Close browser completely
2. Reopen browser
3. Go back to admin Trade Control
4. Trade mode should STILL be WIN

---

### If It's NOT Persisting

Check the browser console for errors:
1. Press F12 to open Developer Tools
2. Go to "Console" tab
3. Look for any red [v0] error messages
4. The logs will show what's happening

---

### Manual Database Check

To verify the database has the setting saved:

1. Go to https://app.supabase.com → Your Project
2. Click "SQL Editor" in left sidebar
3. Click "+ New Query"
4. Paste this (replace USER_ID):
```sql
SELECT * FROM user_trade_control WHERE user_id = 'USER_ID_HERE';
```
5. Click "Run"
6. You should see a row with `trade_mode: win`

If there's NO row, the database save failed.
If there IS a row, the database has it but the frontend isn't reading it.

---

### Expected Behavior

- **First Time Setting**: SUCCESS message appears
- **After Page Reload**: Trade mode still shows WIN (auto-refresh confirms)
- **Next Day**: Log back in, trade mode still WIN
- **Next Trade**: Should result in WIN

If any step fails, the feature isn't working properly.
