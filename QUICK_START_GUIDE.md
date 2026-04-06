# Quick Start Guide - Trading System

## For Admins

### How to Control User Trades

1. **Access Trade Control**
   - Go to: `/admin/trades`
   - Login as admin (use demo account)

2. **Set Trade Mode for a User**
   - Find user in the list
   - Click one of three buttons:
     - 🟢 **WIN** - User's next trades will win
     - 🔴 **LOSE** - User's next trades will lose  
     - ⚪ **AUTO** - Random 50/50 outcomes (default)

3. **Verify the Change**
   - Success message appears below buttons
   - Mode persists even after page refresh

4. **Refresh User List**
   - Click 🔄 refresh icon in top-right
   - Fetches latest users from registry

### Mode Behaviors

| Mode | Result | Profit |
|------|--------|--------|
| WIN | User always wins | Amount × (1 + %) |
| LOSE | User always loses | 0 (amount forfeited) |
| AUTO | 50/50 random | Random outcome |

**Profit % by Duration**:
- 30 seconds: 7.5%
- 60 seconds: 11.5%
- 120 seconds: 15%
- 180 seconds: 18%
- MEGA (>180s): 24%

---

## For Users

### How to Trade

1. **Access Live Trading**
   - Go to: `/dashboard/trade`

2. **Select Market & Pair**
   - Market: Crypto / Forex / Gold
   - Pair: BTC, ETH, EUR/USD, GOLD, etc.

3. **Select Duration Tier**
   - 30s - MEGA (longer = higher profit %)
   - Higher tier = higher minimum/maximum amounts

4. **Enter Trade Amount**
   - Minimum: Tier minimum
   - Maximum: Tier maximum OR your balance
   - Balance shows in top-left

5. **Place Trade**
   - Click 🔼 **UP** or 🔽 **DOWN**
   - Balance immediately deducted
   - Countdown timer starts

6. **Wait for Result**
   - Timer counts down
   - On completion: WIN or LOSS shown
   - Balance updates instantly

7. **View Stats**
   - Go to: `/dashboard/home`
   - See: Live Balance, Total Trades, Win Rate, Total P&L

### Real-Time Updates

- **Balance**: Updates every 3 seconds during trading, immediately after completion
- **Dashboard**: Auto-refreshes every 5 seconds
- **Trades**: Listed in order (most recent first)

---

## System Status Check

### How to Verify Everything is Connected

**In Browser Console** (F12 → Console), watch for these logs:

#### When Admin Sets Mode
```
[v0] CLICK: Button clicked for user demo@bittrading.com mode: win
[v0] CLICK: Posting to /api/admin/trade-control
[v0] CLICK: Server response successful: {success: true, ...}
[v0] CLICK: Verified trade mode is now: win
```

#### When User Places Trade
```
[v0] Placing trade: {pair: "BTC", direction: "up", amount: 1000}
[v0] Trade mode for user USER_ID: win
[v0] WIN MODE: Trade will result in WIN with 11.5% profit
[v0] Balance update: from 10000 to 11150 (profit/loss: 1150)
```

#### Dashboard Refresh
```
[v0] Refreshing dashboard data...
[v0] Got trading account: {balance: 11150, ...}
[v0] Got trades: 1 trades
```

### If Something is Wrong

**Trade Control Not Persisting?**
- Check logs for: `Successfully saved trade control store to file`
- If missing: File system write failed, using memory cache only
- Try setting mode again

**Balance Not Updating?**
- Check logs for: `Balance updated successfully`
- If missing: Database update failed
- Manual page refresh should show correct balance

**Trades Not Closing?**
- Check logs for: `Triggering trade completion at countdown 0`
- If missing: Countdown logic issue
- Try refreshing page

---

## Quick Links

- **Home Dashboard**: `/dashboard/home`
- **Live Trading**: `/dashboard/trade`
- **Admin Panel**: `/admin`
- **Admin - Trade Control**: `/admin/trades`
- **Admin - Users**: `/admin/users`
- **Admin - Balance**: `/admin/balance`

---

## Tips & Tricks

### For Admins
- Set WIN mode before giving demos to interested traders
- Set LOSE mode to see how users handle losses
- Use AUTO mode for realistic 50/50 experience
- Refresh page to see updated user list with trades

### For Users  
- Start with small amounts to learn
- 30s trades are fast but profitable
- MEGA trades offer highest profit % but highest risk
- Check `/dashboard/home` for overall portfolio stats

---

**Last Updated**: February 22, 2026
