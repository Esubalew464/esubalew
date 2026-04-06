# INSTANT REFERENCE CARD

## The Error You're Seeing
```
Failed to create user profile: 
Could not find the table 'public.users' in the schema cache
```

## The Fix (Pick One)

### 🟢 EASIEST - Copy & Paste (5 min)
```
1. Go to: app.supabase.com → SQL Editor
2. New Query
3. Copy from: /scripts/001_supabase_initial_setup.sql
4. Run
5. New Query
6. Copy from: /scripts/002_supabase_rls_policies.sql
7. Run
```

### 🟡 TERMINAL - Command Line (30 sec)
```bash
chmod +x scripts/setup-db.sh
./scripts/setup-db.sh
```

### 🔵 NODE - JavaScript (30 sec)
```bash
node scripts/run-supabase-setup.mjs
```

---

## Verify It Worked

### Step 1: Check Supabase
```
Supabase → Database → Tables
See 11 tables? ✓ Success!
```

### Step 2: Test Signup
```
npm run dev
http://localhost:3000/auth/signup
Create account → Should work! ✓
```

---

## File Locations

| Script | Size | Purpose |
|--------|------|---------|
| `001_supabase_initial_setup.sql` | 253 lines | Create tables |
| `002_supabase_rls_policies.sql` | 163 lines | Setup security |
| `setup-db.sh` | 53 lines | Terminal runner |
| `run-supabase-setup.mjs` | 94 lines | Node runner |

---

## Troubleshooting

| Problem | Solution |
|---------|----------|
| "Table already exists" | Normal! Keep going ✓ |
| "Permission denied" | Check env vars |
| Still error on signup | Refresh, restart server |
| No tables showing | Re-run scripts |

---

## Full Docs

For detailed help:
- `FIX_DATABASE_ERROR_NOW.md` ← Start here
- `SETUP_CHECKLIST_MASTER.md` ← Step-by-step
- `QUICK_FIX.md` ← Super quick version

---

## Status

| Item | Status |
|------|--------|
| Supabase | ✓ Connected |
| Env Vars | ✓ Ready |
| SQL Scripts | ✓ Ready |
| Database Tables | ⏳ **RUN SCRIPTS** |
| RLS Policies | ⏳ **RUN SCRIPTS** |

---

## Next Step

→ Choose easiest option above
→ Run scripts
→ Test signup

**Est time: 5-10 minutes**

---

**You're almost there! Just execute the SQL scripts and you're done!** 🚀
