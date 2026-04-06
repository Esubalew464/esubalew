# ⚡ QUICK START - Supabase Setup (Copy & Paste)

## 🎯 What to Do (3 Simple Steps)

### STEP 1: Create Tables
1. Open: https://app.supabase.com → Your Project
2. Click: **SQL Editor** (left sidebar)
3. Click: **New Query**
4. Copy all content from: `/scripts/001_supabase_initial_setup.sql`
5. Paste into editor
6. Click: **RUN**
7. Wait for: ✅ "Query executed successfully"

### STEP 2: Setup Security
1. Click: **New Query** (in SQL Editor)
2. Copy all content from: `/scripts/002_supabase_rls_policies.sql`
3. Paste into editor
4. Click: **RUN**
5. Wait for: ✅ "Query executed successfully"

### STEP 3: Verify
1. Click: **Database** (left sidebar)
2. Under **public**, you should see 11 tables:
   - ✓ users
   - ✓ trading_accounts
   - ✓ trades
   - ✓ chat_threads
   - ✓ chat_messages
   - ✓ two_factor_auth
   - ✓ two_factor_codes
   - ✓ transactions
   - ✓ withdrawals
   - ✓ deposits
   - ✓ user_trade_control

---

## ✅ Done!

Your database is ready. Now:
```bash
npm run dev
```

Test by signing up at: http://localhost:3000/auth/signup

---

## 📞 Need Help?

| Error | Fix |
|-------|-----|
| "table already exists" | Normal! Just run the script, it's safe |
| "permission denied" | Check env vars in Settings → Vars |
| "no such schema" | Run Step 1 again |
| Can't see tables | Refresh page (F5) or switch database |

---

## 📁 Script Files Location

```
/vercel/share/v0-project/
├── scripts/
│   ├── 001_supabase_initial_setup.sql      ← Copy this (Step 1)
│   └── 002_supabase_rls_policies.sql       ← Copy this (Step 2)
└── SUPABASE_DATABASE_SETUP.md              ← Full guide
```

---

**That's it! You're done in ~15 minutes. 🚀**
