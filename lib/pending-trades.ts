// Pending Trades Management
// Tracks trades that are in progress with countdown timers

import { getAccount, saveAccount } from './trading-store';

export interface PendingTrade {
  id: string;
  pair: string;
  market: string;
  direction: 'up' | 'down';
  amount: number;
  duration: number;
  entryPrice: number;
  expiresAt: string;
  timestamp: string;
  accountType: 'live' | 'demo';
}

// Get all pending trades for current user
export function getPendingTrades(): PendingTrade[] {
  try {
    const pending = localStorage.getItem('pending_trades') || '[]';
    const trades: PendingTrade[] = JSON.parse(pending);
    
    // Filter out trades that have expired
    const now = new Date();
    return trades.filter(t => new Date(t.expiresAt) > now);
  } catch {
    return [];
  }
}

// Add a new pending trade
export function addPendingTrade(trade: PendingTrade): void {
  try {
    const trades = getPendingTrades();
    trades.push(trade);
    localStorage.setItem('pending_trades', JSON.stringify(trades));
  } catch (error) {
    console.error('Error adding pending trade:', error);
  }
}

// Remove a pending trade by ID
export function removePendingTrade(tradeId: string): void {
  try {
    const trades = getPendingTrades();
    const filtered = trades.filter(t => t.id !== tradeId);
    localStorage.setItem('pending_trades', JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing pending trade:', error);
  }
}

// Get remaining seconds for a pending trade
export function getRemainingSeconds(expiresAt: string): number {
  const remaining = new Date(expiresAt).getTime() - new Date().getTime();
  return Math.max(0, Math.ceil(remaining / 1000));
}

// Get count of active pending trades
export function getActivePendingTradeCount(): number {
  return getPendingTrades().length;
}

// Check if user can place more trades (allows multiple concurrent)
export function canPlaceNewTrade(): boolean {
  // Allow unlimited concurrent trades
  return true;
}

// Format remaining time as MM:SS
export function formatRemainingTime(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
}

// Get pending trades grouped by account type
export function getPendingTradesByAccountType(accountType: 'live' | 'demo'): PendingTrade[] {
  return getPendingTrades().filter(t => t.accountType === accountType);
}

// Clear all expired pending trades
export function clearExpiredPendingTrades(): void {
  try {
    const trades = getPendingTrades(); // This already filters expired
    localStorage.setItem('pending_trades', JSON.stringify(trades));
  } catch (error) {
    console.error('Error clearing expired trades:', error);
  }
}
