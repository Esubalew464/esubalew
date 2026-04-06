// Client-side trading store - per-user accounts stored in shared DB
// This module operates on the current logged-in user's account

import {
  getUserAccount,
  saveUserAccount,
  syncRegistryFromAccount,
  getTradeControlForUser,
  broadcastUpdate,
  type TradeRecordStored,
  type UserTradingAccount,
} from './admin-store';

export type TradeRecord = TradeRecordStored;
export type UserAccount = UserTradingAccount;

const DEMO_INITIAL_BALANCE = 10000;

// Get current user ID from auth
function getCurrentUserId(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    const authRaw = localStorage.getItem('bittrading_auth');
    if (!authRaw) return null;
    const auth = JSON.parse(authRaw);
    return auth.userId || null;
  } catch {
    return null;
  }
}

export function getAccount(): UserAccount {
  const userId = getCurrentUserId();
  if (!userId) {
    return { userId: '', liveBalance: 0, demoBalance: DEMO_INITIAL_BALANCE, trades: [] };
  }
  return getUserAccount(userId);
}

export function saveAccount(account: UserAccount) {
  const userId = getCurrentUserId();
  if (!userId) return;
  saveUserAccount(userId, account);
}

export function addTrade(trade: TradeRecord, balanceCredit?: number): UserAccount {
  const userId = getCurrentUserId();
  if (!userId) {
    return { userId: '', liveBalance: 0, demoBalance: DEMO_INITIAL_BALANCE, trades: [] };
  }

  const account = getUserAccount(userId);
  account.trades.unshift(trade);

  // balanceCredit is the actual amount to add back to the balance
  // On win: original stake + winnings (e.g., 10000 + 8500 = 18500)
  // On loss: 0 (stake was already deducted)
  const creditAmount = balanceCredit !== undefined ? balanceCredit : trade.profit;

  if (trade.accountType === 'demo') {
    account.demoBalance += creditAmount;
  } else {
    account.liveBalance += creditAmount;
  }

  saveUserAccount(userId, account);
  syncRegistryFromAccount(userId);
  broadcastUpdate('trade_completed', { userId });

  return account;
}

export function getBalance(type: 'live' | 'demo'): number {
  const account = getAccount();
  return type === 'demo' ? account.demoBalance : account.liveBalance;
}

export function getTradeHistory(accountType?: 'live' | 'demo'): TradeRecord[] {
  const account = getAccount();
  if (accountType) {
    return account.trades.filter(t => t.accountType === accountType);
  }
  return account.trades;
}

export function resetDemoAccount(): UserAccount {
  const userId = getCurrentUserId();
  if (!userId) {
    return { userId: '', liveBalance: 0, demoBalance: DEMO_INITIAL_BALANCE, trades: [] };
  }

  const account = getUserAccount(userId);
  account.demoBalance = DEMO_INITIAL_BALANCE;
  account.trades = account.trades.filter(t => t.accountType !== 'demo');
  saveUserAccount(userId, account);
  syncRegistryFromAccount(userId);
  return account;
}

// Simulate price movement for trading
export function simulatePriceMovement(basePrice: number, durationSeconds: number): number {
  const volatility = 0.002;
  const ticks = durationSeconds;
  let price = basePrice;

  for (let i = 0; i < ticks; i++) {
    const change = (Math.random() - 0.5) * 2 * volatility * price;
    price += change;
  }

  return Number(price.toFixed(2));
}

// Determine win/loss - checks admin trade control first
export function determineTradeResult(
  direction: 'up' | 'down',
  entryPrice: number,
  exitPrice: number
): 'win' | 'loss' {
  const userId = getCurrentUserId();
  if (userId) {
    const control = getTradeControlForUser(userId);
    if (control === 'win') return 'win';
    if (control === 'lose') return 'loss';
  }

  if (direction === 'up') {
    return exitPrice > entryPrice ? 'win' : 'loss';
  }
  return exitPrice < entryPrice ? 'win' : 'loss';
}

// Deduct balance before trade starts (reserve the amount)
export function deductBalanceForTrade(accountType: 'live' | 'demo', amount: number): UserAccount {
  const userId = getCurrentUserId();
  if (!userId) {
    return { userId: '', liveBalance: 0, demoBalance: DEMO_INITIAL_BALANCE, trades: [] };
  }
  const account = getUserAccount(userId);
  if (accountType === 'demo') {
    account.demoBalance -= amount;
  } else {
    account.liveBalance -= amount;
  }
  saveUserAccount(userId, account);
  return account;
}
