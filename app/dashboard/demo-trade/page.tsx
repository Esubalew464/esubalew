'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { TrendingUp, TrendingDown, Trophy, XCircle, Zap, RotateCcw } from 'lucide-react';
import { useCryptoPrices } from '@/hooks/use-crypto-prices';
import { TradingChart } from '@/components/TradingChart';

interface MarketPair {
  symbol: string;
  price: number;
  change: string;
  volume: string;
}

interface TradeTier {
  duration: number;
  label: string;
  min: number;
  max: number | null;
  profit: number;
  description: string;
  quickAmounts: number[];
}

interface TradeRecord {
  id: string;
  pair: string;
  market: string;
  direction: 'up' | 'down';
  amount: number;
  duration: number;
  entry_price: number;
  exit_price: number;
  result: 'win' | 'loss';
  profit: number;
  account_type: 'demo' | 'live';
  created_at: string;
}

const TRADE_TIERS: TradeTier[] = [
  { duration: 30, label: '30s', min: 10, max: 500, profit: 7.5, description: '$10 - $500', quickAmounts: [10, 50, 100, 500] },
  { duration: 60, label: '60s', min: 50, max: 2000, profit: 11.5, description: '$50 - $2K', quickAmounts: [50, 200, 500, 2000] },
  { duration: 120, label: '120s', min: 200, max: 5000, profit: 15, description: '$200 - $5K', quickAmounts: [200, 500, 1000, 5000] },
  { duration: 180, label: '180s', min: 500, max: 10000, profit: 18, description: '$500 - $10K', quickAmounts: [500, 1000, 5000, 10000] },
];

const FOREX_PAIRS: MarketPair[] = [
  { symbol: 'EUR/USD', price: 1.0850, change: '+0.15%', volume: '2.8B' },
  { symbol: 'GBP/USD', price: 1.2680, change: '+0.32%', volume: '1.9B' },
  { symbol: 'USD/JPY', price: 156.45, change: '-0.22%', volume: '2.2B' },
  { symbol: 'AUD/USD', price: 0.6420, change: '-0.18%', volume: '856M' },
  { symbol: 'USD/CAD', price: 1.4120, change: '+0.08%', volume: '1.3B' },
  { symbol: 'CHF/USD', price: 1.1250, change: '+0.12%', volume: '742M' },
];

const GOLD_PAIRS_BASE: MarketPair[] = [
  { symbol: 'GOLD', price: 5111.00, change: '+1.30%', volume: '1.2B' },
  { symbol: 'SILVER', price: 164.50, change: '+0.65%', volume: '456M' },
  { symbol: 'PLATINUM', price: 1050.75, change: '-0.45%', volume: '178M' },
  { symbol: 'PALLADIUM', price: 1285.40, change: '+2.12%', volume: '234M' },
  { symbol: 'COPPER', price: 5.45, change: '-0.32%', volume: '567M' },
  { symbol: 'CRUDE', price: 82.30, change: '+0.58%', volume: '3.1B' },
];

const MARKETS = [
  { name: 'Crypto', icon: 'C' },
  { name: 'Forex', icon: 'F' },
  { name: 'Gold', icon: 'G' },
];

const DEMO_BALANCE = 10000;
const accountType = 'demo' as const;

export default function DemoTradePage() {
  const [activeMarket, setActiveMarket] = useState('Crypto');
  const [commodityPrices, setCommodityPrices] = useState<Record<string, { price: number; change24h: number }>>({});
  const [selectedPair, setSelectedPair] = useState('BTC');
  const [balance, setBalance] = useState(0);
  const [tradeAmount, setTradeAmount] = useState('');
  const [selectedTierIndex, setSelectedTierIndex] = useState(0);
  const [isTrading, setIsTrading] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [entryPrice, setEntryPrice] = useState(0);
  const [currentPrice, setCurrentPrice] = useState(0);
  const [tradeDirection, setTradeDirection] = useState<'up' | 'down' | null>(null);
  const [tradeResult, setTradeResult] = useState<{ result: 'win' | 'loss'; profit: number } | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const [livePrices, setLivePrices] = useState<Record<string, number>>({});
  const priceIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const countdownRef = useRef<NodeJS.Timeout | null>(null);
  const tradeCompletedRef = useRef(false);

  const [recentTrades, setRecentTrades] = useState<TradeRecord[]>([]);
  const [activeTrades, setActiveTrades] = useState<TradeRecord[]>([]);

  const { prices: apiPrices = {} } = useCryptoPrices();

  const currentTier = TRADE_TIERS[selectedTierIndex];

  const cryptoPairs = useMemo(() => [
    { symbol: 'BTC',  price: apiPrices['BTC']?.price  || 74250.00, change: apiPrices['BTC']  ? `${apiPrices['BTC'].change24h  >= 0 ? '+' : ''}${apiPrices['BTC'].change24h.toFixed(2)}%`  : '-2.10%', volume: '3.4B' },
    { symbol: 'ETH',  price: apiPrices['ETH']?.price  || 1820.50,  change: apiPrices['ETH']  ? `${apiPrices['ETH'].change24h  >= 0 ? '+' : ''}${apiPrices['ETH'].change24h.toFixed(2)}%`  : '-3.40%', volume: '3.6B' },
    { symbol: 'USDC', price: apiPrices['USDC']?.price || 1.00,     change: apiPrices['USDC'] ? `${apiPrices['USDC'].change24h >= 0 ? '+' : ''}${apiPrices['USDC'].change24h.toFixed(2)}%` : '+0.01%', volume: '1.9B' },
    { symbol: 'XRP',  price: apiPrices['XRP']?.price  || 2.18,     change: apiPrices['XRP']  ? `${apiPrices['XRP'].change24h  >= 0 ? '+' : ''}${apiPrices['XRP'].change24h.toFixed(2)}%`  : '-1.80%', volume: '412M' },
    { symbol: 'SOL',  price: apiPrices['SOL']?.price  || 126.40,   change: apiPrices['SOL']  ? `${apiPrices['SOL'].change24h  >= 0 ? '+' : ''}${apiPrices['SOL'].change24h.toFixed(2)}%`  : '-4.20%', volume: '673M' },
    { symbol: 'BNB',  price: apiPrices['BNB']?.price  || 580.20,   change: apiPrices['BNB']  ? `${apiPrices['BNB'].change24h  >= 0 ? '+' : ''}${apiPrices['BNB'].change24h.toFixed(2)}%`  : '-1.50%', volume: '356M' },
  ] as MarketPair[], [apiPrices]);

  // Memoize gold pairs — use live commodity prices when available, fall back to GOLD_PAIRS_BASE
  const goldPairs = useMemo(() => {
    return GOLD_PAIRS_BASE.map(pair => {
      const live = commodityPrices[pair.symbol];
      if (live?.price) {
        const ch = live.change24h ?? 0;
        return {
          ...pair,
          price: live.price,
          change: `${ch >= 0 ? '+' : ''}${ch.toFixed(2)}%`,
        };
      }
      return pair;
    }) as MarketPair[];
  }, [commodityPrices]);

  const getMarketPairs = useCallback(() => {
    switch (activeMarket) {
      case 'Forex': return FOREX_PAIRS;
      case 'Gold': return goldPairs;
      default: return cryptoPairs;
    }
  }, [activeMarket, cryptoPairs, goldPairs]);

  const marketPairs = useMemo(() => getMarketPairs(), [getMarketPairs]);

  // Load demo account and trades from database on mount
  useEffect(() => {
    const fetchDemoAccount = async () => {
      try {
        const res = await fetch('/api/user/trading-accounts?type=demo');
        if (!res.ok) return;
        const account = await res.json();
        const accountData = Array.isArray(account) ? account[0] : account;
        if (accountData && accountData.balance !== undefined) {
          setBalance(accountData.balance);
        }

        const tradesRes = await fetch('/api/user/trades?type=demo');
        if (tradesRes.ok) {
          const trades = await tradesRes.json();
          const allTrades = Array.isArray(trades) ? trades : [];
          const pending = allTrades.filter((t: any) => t.status === 'pending');
          const closed = allTrades.filter((t: any) => t.status !== 'pending');

          if (pending.length > 0) {
            setActiveTrades([pending[0]]);
          } else {
            setActiveTrades([]);
          }
          setRecentTrades(closed.slice(0, 10));

          if (pending.length > 0) {
            const activeTrade = pending[0];
            const exitTime = new Date(activeTrade.created_at).getTime() + activeTrade.duration * 1000;
            const timeRemaining = Math.max(0, Math.floor((exitTime - Date.now()) / 1000));
            if (timeRemaining > 0) {
              tradeCompletedRef.current = false;
              setIsTrading(true);
              setCountdown(timeRemaining);
              setSelectedPair(activeTrade.pair);
              setTradeAmount(String(activeTrade.amount));
              setTradeDirection(activeTrade.direction);
              setEntryPrice(activeTrade.entry_price);
            }
          }
        } else {
          setRecentTrades([]);
          setActiveTrades([]);
        }
      } catch {
        setRecentTrades([]);
      }
    };

    fetchDemoAccount();
  }, []);

  // Update live prices when apiPrices or commodityPrices change
  useEffect(() => {
    if (Object.keys(apiPrices).length === 0 && Object.keys(commodityPrices).length === 0) return;
    const prices: Record<string, number> = {};
    for (const [symbol, data] of Object.entries(apiPrices)) {
      prices[symbol] = (data as any)?.price || 0;
    }
    for (const [symbol, data] of Object.entries(commodityPrices)) {
      prices[symbol] = data?.price || 0;
    }
    prices['EUR/USD'] = 1.0850;
    prices['GBP/USD'] = 1.2680;
    prices['USD/JPY'] = 156.45;
    prices['AUD/USD'] = 0.6420;
    prices['USD/CAD'] = 1.4120;
    prices['CHF/USD'] = 1.1250;
    setLivePrices(prices);
    const cur = prices[selectedPair] || 0;
    setCurrentPrice(cur);
  }, [apiPrices, commodityPrices, selectedPair]);

  // Fetch commodity prices (same as live trade)
  useEffect(() => {
    const fetchCommodities = async () => {
      try {
        const response = await fetch('/api/commodities');
        if (!response.ok) return;
        const data = await response.json();
        setCommodityPrices(data);
      } catch { /* silently ignore */ }
    };
    fetchCommodities();
    const interval = setInterval(fetchCommodities, 30000);
    return () => clearInterval(interval);
  }, []);

  // Live price simulation
  useEffect(() => {
    if (priceIntervalRef.current) clearInterval(priceIntervalRef.current);
    priceIntervalRef.current = setInterval(() => {
      setLivePrices(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(key => {
          const volatility = updated[key] > 1000 ? 0.0003 : updated[key] > 100 ? 0.0005 : 0.001;
          const change = (Math.random() - 0.5) * 2 * volatility * updated[key];
          updated[key] = Number((updated[key] + change).toFixed(updated[key] > 100 ? 2 : 4));
        });
        return updated;
      });
    }, 1000);
    return () => { if (priceIntervalRef.current) clearInterval(priceIntervalRef.current); };
  }, []);

  // Update current price
  useEffect(() => {
    const price = livePrices[selectedPair];
    if (price) setCurrentPrice(price);
  }, [livePrices, selectedPair]);

  // Poll balance when not trading
  useEffect(() => {
    const interval = setInterval(async () => {
      if (!isTrading) {
        try {
          const res = await fetch('/api/user/trading-accounts?type=demo');
          if (res.ok) {
            const account = await res.json();
            const accountData = Array.isArray(account) ? account[0] : account;
            if (accountData && accountData.balance !== undefined) setBalance(accountData.balance);
          }
        } catch { /* silent */ }
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [isTrading]);

  // Countdown timer
  useEffect(() => {
    if (!isTrading || countdown <= 0) return;
    countdownRef.current = setTimeout(() => setCountdown(prev => prev - 1), 1000);
    return () => { if (countdownRef.current) clearTimeout(countdownRef.current); };
  }, [isTrading, countdown]);

  const getAmountValidation = useCallback(() => {
    const amount = Number(tradeAmount);
    if (!amount || amount <= 0) return { valid: false, message: '' };
    if (amount < currentTier.min) return { valid: false, message: `Minimum for ${currentTier.label} is $${currentTier.min.toLocaleString()}` };
    if (currentTier.max && amount > currentTier.max) return { valid: false, message: `Maximum for ${currentTier.label} is $${currentTier.max.toLocaleString()}` };
    if (amount > balance) return { valid: false, message: `Insufficient demo balance. Balance: $${balance.toFixed(2)}` };
    return { valid: true, message: '' };
  }, [tradeAmount, currentTier, balance]);

  const completeTrade = useCallback(async () => {
    const exitPrice = livePrices[selectedPair] || currentPrice;

    try {
      let activeTrade = activeTrades[0];
      if (!activeTrade) {
        const fallbackRes = await fetch('/api/user/trades?type=demo');
        if (fallbackRes.ok) {
          const allTrades = await fallbackRes.json();
          const pendingTrades = (allTrades as any[]).filter((t: any) => t.status === 'pending');
          activeTrade = pendingTrades[0];
        }
        if (!activeTrade) {
          setIsTrading(false);
          return;
        }
        setActiveTrades([activeTrade]);
      }

      const activeTradeId = activeTrade.id;
      const tradeAmountValue = activeTrade.amount;

      let tradeResultValue = activeTrade.result as 'win' | 'loss' | string;
      let tradeProfitLoss = activeTrade.profit;

      if (!tradeResultValue || !['win', 'loss'].includes(tradeResultValue)) {
        const tradeRes = await fetch('/api/user/trades?type=demo');
        if (tradeRes.ok) {
          const trades = await tradeRes.json();
          const dbTrade = (trades as any[]).find((t: any) => t.id === activeTradeId);
          if (dbTrade) {
            tradeResultValue = Number(dbTrade.profit) > 0 ? 'win' : 'loss';
            if (dbTrade.profit !== null && dbTrade.profit !== undefined) {
              tradeProfitLoss = dbTrade.profit;
            } else {
              const PROFIT_PERCENTAGES: Record<number, number> = { 30: 0.075, 60: 0.115, 120: 0.15, 180: 0.18 };
              const pct = PROFIT_PERCENTAGES[activeTrade.duration] ?? 0.15;
              tradeProfitLoss = tradeResultValue === 'win' ? tradeAmountValue * pct : -(tradeAmountValue * pct);
            }
          }
        }

        if (!['win', 'loss'].includes(tradeResultValue as string)) {
          const PROFIT_PERCENTAGES: Record<number, number> = { 30: 0.075, 60: 0.115, 120: 0.15, 180: 0.18 };
          const pct = PROFIT_PERCENTAGES[activeTrades[0]?.duration] ?? 0.15;
          tradeResultValue = 'loss';
          tradeProfitLoss = -(tradeAmountValue * pct);
        }
      }

      const finalResult = tradeResultValue as 'win' | 'loss';
      const finalProfitLoss = Number(tradeProfitLoss) || 0;

      // Close the trade in DB (also settles P&L to balance server-side)
      const closeRes = await fetch('/api/user/trades/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tradeId: activeTradeId, exitPrice }),
      });

      if (!closeRes.ok) {
        setIsTrading(false);
        return;
      }

      // Fetch fresh balance from DB to reflect settled P&L in UI
      try {
        const freshAccountRes = await fetch('/api/user/trading-accounts?type=demo');
        if (freshAccountRes.ok) {
          const freshAccount = await freshAccountRes.json();
          const accountData = Array.isArray(freshAccount) ? freshAccount[0] : freshAccount;
          if (accountData && accountData.balance !== undefined) setBalance(accountData.balance);
        }
      } catch { /* keep existing balance in UI */ }

      setTradeResult({ result: finalResult, profit: finalProfitLoss });

      // Refresh recent trades
      try {
        const tradesRes = await fetch('/api/user/trades?type=demo');
        if (tradesRes.ok) {
          const trades = await tradesRes.json();
          const closed = (Array.isArray(trades) ? trades : []).filter((t: any) => t.status !== 'pending');
          setRecentTrades(closed.slice(0, 10));
        }
      } catch { /* silent */ }

      setShowResult(true);
      setTimeout(() => {
        setShowResult(false);
        setIsTrading(false);
        setTradeDirection(null);
        setActiveTrades([]);
        setSelectedPair('BTC');
        setTradeAmount(String(currentTier.min));
      }, 3000);
    } catch {
      setIsTrading(false);
      setTradeDirection(null);
    }
  }, [selectedPair, livePrices, currentPrice, balance, activeTrades, currentTier]);

  // Trade completion trigger
  useEffect(() => {
    if (isTrading && countdown === 0 && tradeDirection && !tradeCompletedRef.current) {
      tradeCompletedRef.current = true;
      completeTrade();
    }
  }, [countdown, isTrading, tradeDirection, completeTrade]);

  const validation = useMemo(() => getAmountValidation(), [getAmountValidation]);

  const placeTrade = async (direction: 'up' | 'down') => {
    if (!validation.valid || isTrading) return;

    try {
      const amount = Number(tradeAmount);
      const entryPriceValue = livePrices[selectedPair] || currentPrice;

      const tradeRes = await fetch('/api/user/trades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pair: selectedPair,
          market: activeMarket,
          direction,
          amount,
          duration: currentTier.duration,
          entryPrice: entryPriceValue,
          exitPrice: entryPriceValue,
          accountType,
        }),
      });

      if (!tradeRes.ok) {
        const error = await tradeRes.json();
        alert(`Trade failed: ${error.error || 'Unknown error'}`);
        return;
      }

      const trade = await tradeRes.json();

      tradeCompletedRef.current = false;
      setTradeDirection(direction);
      setEntryPrice(entryPriceValue);
      setCountdown(currentTier.duration);
      setIsTrading(true);
      setTradeResult(null);
      setShowResult(false);
      setActiveTrades([trade]);
    } catch (error) {
      alert(`Error placing trade: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleResetDemo = async () => {
    if (isTrading) {
      alert('Cannot reset while a trade is active.');
      return;
    }
    if (!confirm('Reset your demo account balance to $10,000? This will clear all demo trade history.')) return;

    setIsResetting(true);
    try {
      const res = await fetch('/api/user/demo-account/reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.ok) {
        setBalance(DEMO_BALANCE);
        setRecentTrades([]);
        setActiveTrades([]);
        setTradeAmount('');
        setShowResult(false);
        setTradeResult(null);
      } else {
        const err = await res.json();
        alert(`Reset failed: ${err.error || 'Unknown error'}`);
      }
    } catch {
      alert('Reset failed. Please try again.');
    } finally {
      setIsResetting(false);
    }
  };

  const selectedPairData = useMemo(() => marketPairs.find(p => p.symbol === selectedPair), [marketPairs, selectedPair]);
  const displayPrice = livePrices[selectedPair] || selectedPairData?.price || 0;
  const displayChange = useMemo(() => {
    const priceData = apiPrices[selectedPair];
    return priceData && typeof priceData === 'object' && 'change24h' in priceData
      ? `${priceData.change24h >= 0 ? '+' : ''}${priceData.change24h.toFixed(2)}%`
      : selectedPairData?.change || '+0.00%';
  }, [apiPrices, selectedPair, selectedPairData]);

  const winRate = useMemo(() => {
    const wins = recentTrades.filter(t => t.result === 'win').length;
    return recentTrades.length > 0 ? Math.round((wins / recentTrades.length) * 100) : 0;
  }, [recentTrades]);

  const totalProfit = useMemo(() => recentTrades.reduce((sum, t) => sum + (t.profit || 0), 0), [recentTrades]);

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-bold text-foreground">Demo Trading</h1>
          <p className="text-muted-foreground text-sm mt-1">Practice with $10,000 virtual funds — same logic as live trading</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 sm:px-4 py-2 bg-yellow-500/20 text-yellow-400 text-xs sm:text-sm font-bold uppercase rounded-lg border border-yellow-500/30">
            DEMO
          </span>
          <button
            onClick={handleResetDemo}
            disabled={isResetting || isTrading}
            className="flex items-center gap-2 px-4 py-2 bg-muted/30 text-muted-foreground border border-border rounded-lg hover:bg-muted/50 hover:text-foreground transition-all font-semibold text-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <RotateCcw size={15} className={isResetting ? 'animate-spin' : ''} />
            Reset Demo
          </button>
        </div>
      </div>

      {/* Balance Bar */}
      <div className="rounded-xl p-3 sm:p-4 flex items-center justify-between border bg-yellow-500/10 border-yellow-500/30">
        <div>
          <p className="text-[10px] sm:text-xs text-muted-foreground font-semibold uppercase">Demo Balance</p>
          <p className="text-xl sm:text-2xl font-bold text-foreground">
            ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>
        <div className="flex gap-6 text-right text-sm">
          <div>
            <p className="text-xs text-muted-foreground uppercase font-semibold">Win Rate</p>
            <p className="font-bold text-foreground">{winRate}%</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground uppercase font-semibold">P&amp;L</p>
            <p className={`font-bold ${totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalProfit >= 0 ? '+' : ''}${totalProfit.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>
      </div>

      {/* Market Coins Showcase */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {cryptoPairs.slice(0, 6).map((pair) => (
          <div
            key={pair.symbol}
            className="bg-card border border-border rounded-lg p-3 hover:border-primary/50 transition-colors cursor-pointer"
            onClick={() => { setActiveMarket('Crypto'); setSelectedPair(pair.symbol); }}
          >
            <p className="font-bold text-sm text-foreground">{pair.symbol}</p>
            <p className="text-xs text-muted-foreground">${pair.price.toFixed(2)}</p>
            <p className={`text-xs font-semibold ${pair.change.includes('+') ? 'text-green-400' : 'text-red-400'}`}>{pair.change}</p>
          </div>
        ))}
      </div>

      {/* Trade Result Overlay */}
      {showResult && tradeResult && (
        <div className={`rounded-xl p-6 border-2 flex items-center gap-4 animate-in fade-in slide-in-from-top-2 ${
          tradeResult.result === 'win'
            ? 'bg-green-500/10 border-green-500/50'
            : 'bg-red-500/10 border-red-500/50'
        }`}>
          {tradeResult.result === 'win' ? (
            <Trophy className="text-green-400" size={32} />
          ) : (
            <XCircle className="text-red-400" size={32} />
          )}
          <div>
            <p className={`text-lg font-bold ${tradeResult.result === 'win' ? 'text-green-400' : 'text-red-400'}`}>
              {tradeResult.result === 'win' ? 'You Won!' : 'You Lost'}
            </p>
            <p className="text-sm text-muted-foreground">
              {tradeResult.profit >= 0 ? '+' : '-'}${Math.abs(tradeResult.profit).toFixed(2)} (Demo)
            </p>
          </div>
          <button onClick={() => setShowResult(false)} className="ml-auto text-muted-foreground hover:text-foreground">
            <XCircle size={20} />
          </button>
        </div>
      )}

      {/* Main Trading Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Left Sidebar - Markets */}
        <div className="bg-card border border-border rounded-xl p-4 h-fit lg:sticky lg:top-24 order-2 lg:order-1">
          <h3 className="font-bold text-xs sm:text-sm mb-4 text-foreground">Markets</h3>
          <div className="space-y-2 mb-4">
            {MARKETS.map((market) => (
              <button
                key={market.name}
                onClick={() => {
                  setActiveMarket(market.name);
                  const pairs = market.name === 'Forex' ? FOREX_PAIRS : market.name === 'Gold' ? goldPairs : cryptoPairs;
                  setSelectedPair(pairs[0].symbol);
                }}
                className={`w-full px-3 py-2 rounded-lg font-semibold text-sm transition-all ${
                  activeMarket === market.name
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-background hover:bg-primary/10'
                }`}
              >
                {market.name}
              </button>
            ))}
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto">
            {marketPairs.map((pair) => (
              <button
                key={pair.symbol}
                onClick={() => setSelectedPair(pair.symbol)}
                disabled={isTrading}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-all ${
                  selectedPair === pair.symbol
                    ? 'bg-primary/20 border border-primary text-primary font-bold'
                    : 'border border-border/50 hover:bg-background'
                } ${isTrading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex justify-between">
                  <span>{pair.symbol}</span>
                  <span className={pair.change.includes('+') ? 'text-green-400' : 'text-red-400'}>{pair.change}</span>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Center - Chart */}
        <div className="lg:col-span-2 space-y-4 order-2 lg:order-2">
          <div className="bg-card border border-border rounded-xl p-4">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-2xl font-bold text-foreground">{selectedPair}/USDT</h2>
                <p className="text-sm text-muted-foreground">Demo market data</p>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-primary">
                  ${displayPrice.toFixed(displayPrice > 100 ? 2 : 4)}
                </p>
                <p className={`text-sm font-semibold ${displayChange.includes('+') ? 'text-green-400' : 'text-red-400'}`}>
                  {displayChange} 24h
                </p>
              </div>
            </div>

            {/* Real-time Candlestick Chart with Countdown Overlay */}
            <TradingChart
              symbol={selectedPair}
              isTrading={isTrading}
              countdown={countdown}
              tradeDirection={tradeDirection}
              entryPrice={entryPrice}
            />
          </div>

          <div className="bg-card border border-border rounded-xl p-4">
            <h3 className="font-bold text-sm mb-3 text-foreground flex items-center gap-2">
              <Zap size={16} className="text-yellow-400" />
              Active Demo Trades
            </h3>
            {activeTrades.length === 0 ? (
              <div className="text-center py-4 text-muted-foreground text-xs">
                <p>No active trades</p>
              </div>
            ) : (
              <div className="space-y-2">
                {activeTrades.slice(0, 1).map(trade => (
                  <div key={`${trade.id}-active`} className="p-3 rounded-lg border border-yellow-500/30 bg-yellow-500/5 text-sm">
                    <div className="flex justify-between items-center">
                      <div className="flex gap-2 items-center">
                        {trade.direction === 'up' ? <TrendingUp size={14} className="text-green-400" /> : <TrendingDown size={14} className="text-red-400" />}
                        <span className="font-semibold">{trade.pair}</span>
                        <span className="text-xs text-muted-foreground">${trade.amount}</span>
                      </div>
                      <span className="text-xs font-mono text-yellow-400 font-bold animate-pulse">{countdown}s</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right - Trade Panel */}
        <div className="bg-card border border-border rounded-xl p-6 h-fit lg:sticky lg:top-24 order-1 lg:order-3">
          <h3 className="font-bold text-sm mb-4 text-foreground">Place Demo Trade</h3>

          {/* Tier Selection */}
          <div className="space-y-3 mb-4">
            <div className="flex gap-1 flex-wrap">
              {TRADE_TIERS.map((tier, idx) => (
                <button
                  key={tier.label}
                  onClick={() => setSelectedTierIndex(idx)}
                  disabled={isTrading}
                  className={`px-2 py-1 rounded text-xs font-bold transition-all ${
                    selectedTierIndex === idx
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-background border border-border hover:border-primary'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground">{currentTier.description} — {currentTier.profit}% profit</p>
          </div>

          {/* Amount Input */}
          <div className="space-y-2 mb-4">
            <input
              type="number"
              value={tradeAmount}
              onChange={(e) => setTradeAmount(e.target.value)}
              placeholder={`Min: $${currentTier.min}`}
              disabled={isTrading}
              className="w-full px-3 py-2 bg-background border border-border rounded-lg text-sm font-semibold focus:border-primary outline-none disabled:opacity-50"
            />
            {validation.message && <p className="text-xs text-red-400">{validation.message}</p>}

            <div className="grid grid-cols-4 gap-1">
              {currentTier.quickAmounts.slice(0, 4).filter(a => a <= balance).map(amt => (
                <button
                  key={amt}
                  onClick={() => setTradeAmount(String(amt))}
                  disabled={isTrading}
                  className="px-2 py-1 bg-primary/10 text-primary text-xs font-bold rounded hover:bg-primary/20 disabled:opacity-50"
                >
                  ${amt.toLocaleString()}
                </button>
              ))}
            </div>
          </div>

          {/* Trade Buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => placeTrade('up')}
              disabled={isTrading || !validation.valid}
              className="py-3 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <TrendingUp size={16} /> UP
            </button>
            <button
              onClick={() => placeTrade('down')}
              disabled={isTrading || !validation.valid}
              className="py-3 bg-red-500 text-white font-bold rounded-lg hover:bg-red-600 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <TrendingDown size={16} /> DOWN
            </button>
          </div>

          {/* Countdown */}
          {isTrading && (
            <div className="mt-4 text-center">
              <p className="text-xs text-muted-foreground mb-2">TIME REMAINING</p>
              <p className={`text-4xl font-bold ${countdown <= 10 ? 'text-red-400 animate-pulse' : 'text-primary'}`}>
                {countdown}s
              </p>
              <p className="text-xs text-muted-foreground mt-2">Entry: ${entryPrice.toFixed(entryPrice > 100 ? 2 : 4)}</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Trades */}
      {recentTrades.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-6">
          <h3 className="font-bold text-foreground mb-4 flex items-center gap-2">
            <Trophy size={18} className="text-yellow-400" />
            Demo Trade History
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 font-bold text-muted-foreground">Pair</th>
                  <th className="text-left py-3 px-4 font-bold text-muted-foreground">Direction</th>
                  <th className="text-right py-3 px-4 font-bold text-muted-foreground">Amount</th>
                  <th className="text-right py-3 px-4 font-bold text-muted-foreground">Entry</th>
                  <th className="text-center py-3 px-4 font-bold text-muted-foreground">Result</th>
                  <th className="text-right py-3 px-4 font-bold text-muted-foreground">Profit</th>
                </tr>
              </thead>
              <tbody>
                {recentTrades.map(trade => (
                  <tr key={trade.id} className="border-b border-border hover:bg-background/50">
                    <td className="py-3 px-4 font-bold">{trade.pair}</td>
                    <td className="py-3 px-4">
                      {trade.direction === 'up'
                        ? <span className="flex items-center gap-1"><TrendingUp size={14} className="text-green-400" /> UP</span>
                        : <span className="flex items-center gap-1"><TrendingDown size={14} className="text-red-400" /> DOWN</span>
                      }
                    </td>
                    <td className="text-right py-3 px-4">${trade.amount.toLocaleString()}</td>
                    <td className="text-right py-3 px-4">${trade.entry_price.toLocaleString('en-US', { maximumFractionDigits: 2 })}</td>
                    <td className="text-center py-3 px-4">
                      {trade.result === 'win'
                        ? <span className="text-green-400 font-bold">WIN</span>
                        : <span className="text-red-400 font-bold">LOSS</span>
                      }
                    </td>
                    <td className={`text-right py-3 px-4 font-bold ${(trade.profit || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      {(trade.profit || 0) >= 0 ? '+' : ''}${Math.abs(trade.profit || 0).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
