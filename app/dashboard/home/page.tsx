'use client';

import { useState, useEffect, useMemo } from 'react';import Link from "next/link"
import { Eye, EyeOff, TrendingUp, ChevronUp, ChevronDown, Download, ChevronRight } from 'lucide-react';

interface CoinData {
  symbol: string;
  price?: number;
  change24h?: number;
}

// Mini coin listing component for home dashboard
function CoinListingSection() {
  const [cryptoData, setCryptoData] = useState<CoinData[]>([
    { symbol: 'BTC' },
    { symbol: 'ETH' },
    { symbol: 'USDC' },
    { symbol: 'XRP' },
    { symbol: 'SOL' },
  ]);
  const [filterType, setFilterType] = useState('all');

  useEffect(() => {
    const fetchPrices = async () => {
      try {
        const res = await fetch('/api/prices');
        if (!res.ok) return;
        const data = await res.json();

        // /api/prices returns an array: [{ symbol, price, change24h, ... }]
        const priceMap: Record<string, { price: number; change24h: number }> = {};
        if (Array.isArray(data)) {
          data.forEach((item: any) => {
            if (item.symbol) priceMap[item.symbol] = item;
          });
        } else if (typeof data === 'object') {
          Object.assign(priceMap, data);
        }

        setCryptoData(prev => prev.map(coin => {
          const entry = priceMap[coin.symbol];
          if (!entry) return coin;
          return {
            ...coin,
            price: entry.price ?? coin.price,
            change24h: entry.change24h ?? coin.change24h,
          };
        }));
      } catch {
        // silently keep existing values on fetch failure
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 15000);
    return () => clearInterval(interval);
  }, []);

  const filteredCoins = useMemo(() => {
    if (filterType === 'gainers') {
      return cryptoData.filter(c => c.change24h && c.change24h > 0).sort((a, b) => (b.change24h || 0) - (a.change24h || 0));
    } else if (filterType === 'losers') {
      return cryptoData.filter(c => c.change24h && c.change24h < 0).sort((a, b) => (a.change24h || 0) - (b.change24h || 0));
    }
    return cryptoData;
  }, [filterType, cryptoData]);

  const gainersCount = cryptoData.filter(c => c.change24h && c.change24h > 0).length;
  const losersCount = cryptoData.filter(c => c.change24h && c.change24h < 0).length;

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-2">
        <div className="flex gap-2">
          <button
            onClick={() => setFilterType('all')}
            className={`px-3 py-1.5 text-sm rounded-lg transition ${
              filterType === 'all' ? 'bg-primary text-white' : 'bg-background text-muted-foreground hover:text-foreground'
            }`}
          >
            All
          </button>
          <button
            onClick={() => setFilterType('gainers')}
            className={`px-3 py-1.5 text-sm rounded-lg transition flex items-center gap-1 ${
              filterType === 'gainers' ? 'bg-green-500/20 text-green-400' : 'bg-background text-muted-foreground hover:text-foreground'
            }`}
          >
            <ChevronUp size={14} /> Gainers ({gainersCount})
          </button>
          <button
            onClick={() => setFilterType('losers')}
            className={`px-3 py-1.5 text-sm rounded-lg transition flex items-center gap-1 ${
              filterType === 'losers' ? 'bg-red-500/20 text-red-400' : 'bg-background text-muted-foreground hover:text-foreground'
            }`}
          >
            <ChevronDown size={14} /> Losers ({losersCount})
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border bg-background/50">
              <th className="text-left p-3 text-muted-foreground font-semibold">#</th>
              <th className="text-left p-3 text-muted-foreground font-semibold">Pair</th>
              <th className="text-right p-3 text-muted-foreground font-semibold">Price</th>
              <th className="text-right p-3 text-muted-foreground font-semibold">24h Change</th>
              <th className="text-right p-3 text-muted-foreground font-semibold">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredCoins.map((coin, idx) => (
              <tr key={coin.symbol} className="border-b border-border/50 hover:bg-background/50 transition">
                <td className="p-3 text-muted-foreground">{idx + 1}</td>
                <td className="p-3 font-semibold text-foreground">{coin.symbol}/USDT</td>
                <td className="p-3 text-right text-foreground">${coin.price?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}</td>
                <td className={`p-3 text-right font-semibold ${
                  coin.change24h && coin.change24h > 0 ? 'text-green-400' : 'text-red-400'
                }`}>
                  {coin.change24h && coin.change24h > 0 ? '+' : ''}{coin.change24h?.toFixed(2) || '0.00'}%
                </td>
                <td className="p-3 text-right">
                  <Link href={`/dashboard/trade?pair=${coin.symbol}`} className="px-3 py-1 bg-primary text-white rounded text-xs font-semibold hover:bg-primary/90 transition inline-block">
                    Trade
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const marketStats = [
  { label: 'Total Market Cap', value: '$2.4T', change: '+2.5% 24h', positive: true },
  { label: '24h Volume', value: '$89.2B', sublabel: 'All Markets' },
  { label: 'BTC Dominance', value: '52.8%', sublabel: 'Market Share' },
  { label: 'Active Markets', value: '50', sublabel: 'Trading Pairs' },
];

function MarketOverviewSection() {
  const [stats, setStats] = useState(marketStats);

  useEffect(() => {
    const fetchGlobal = async () => {
      try {
        const res = await fetch('/api/prices');
        if (!res.ok) return;
        const data = await res.json();

        // Derive market cap and BTC dominance from live prices if available
        const btcEntry = data['BTC'] || data['BTCUSDT'];
        const btcPrice = btcEntry?.price ?? null;
        const btcDominance = btcEntry?.btcDominance ?? null;
        const globalMarketCap = btcEntry?.globalMarketCap ?? null;
        const volume24h = btcEntry?.volume24h ?? null;

        setStats(prev => prev.map(s => {
          if (s.label === 'BTC Dominance' && btcDominance != null)
            return { ...s, value: `${Number(btcDominance).toFixed(1)}%` };
          if (s.label === 'Total Market Cap' && globalMarketCap != null)
            return { ...s, value: `$${(Number(globalMarketCap) / 1e12).toFixed(2)}T` };
          if (s.label === '24h Volume' && volume24h != null)
            return { ...s, value: `$${(Number(volume24h) / 1e9).toFixed(1)}B` };
          return s;
        }));
      } catch {
        // keep static fallback values on failure
      }
    };

    fetchGlobal();
    const interval = setInterval(fetchGlobal, 60000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map((stat, i) => (
        <div key={i} className="bg-card border border-border rounded-xl p-4 hover:border-primary/50 transition">
          <p className="text-muted-foreground text-sm mb-2">{stat.label}</p>
          <p className="text-2xl font-bold text-foreground mb-1">{stat.value}</p>
          {stat.change && (
            <p className={`text-sm font-semibold ${stat.positive ? 'text-green-400' : 'text-red-400'}`}>
              {stat.change}
            </p>
          )}
          {stat.sublabel && <p className="text-xs text-muted-foreground">{stat.sublabel}</p>}
        </div>
      ))}
    </div>
  );
}

export default function DashboardHome() {
  const [showBalance, setShowBalance] = useState(true);
  const [liveBalance, setLiveBalance] = useState(0);
  const [totalTrades, setTotalTrades] = useState(0);
  const [winRate, setWinRate] = useState('0.0');
  const [totalPnL, setTotalPnL] = useState(0);
  const [loading, setLoading] = useState(true);

  const refreshData = async () => {
    try {
      setLoading(true);

      // Fetch live trading account directly from the correct API route
      const accountRes = await fetch('/api/user/trading-accounts?type=live');
      if (!accountRes.ok) {
        setLiveBalance(0);
        setTotalTrades(0);
        setWinRate('0.0');
        setTotalPnL(0);
        setLoading(false);
        return;
      }

      const account = await accountRes.json();
      if (!account || account.error) {
        setLiveBalance(0);
        setTotalTrades(0);
        setWinRate('0.0');
        setTotalPnL(0);
        setLoading(false);
        return;
      }

      setLiveBalance(account.balance || 0);

      // Fetch trades from the correct API route
      const tradesRes = await fetch('/api/user/trades?type=live');
      if (tradesRes.ok) {
        const trades = await tradesRes.json();
        const allTrades = Array.isArray(trades) ? trades : [];
        setTotalTrades(allTrades.length);

        const closedTrades = allTrades.filter((t: any) => t.status === 'closed');
        const winningTrades = closedTrades.filter((t: any) => (t.profit || 0) > 0);
        setWinRate(closedTrades.length > 0 ? ((winningTrades.length / closedTrades.length) * 100).toFixed(1) : '0.0');

        const pnl = allTrades.reduce((sum: number, t: any) => sum + (t.profit || 0), 0);
        setTotalPnL(pnl);
      } else {
        setTotalTrades(0);
        setWinRate('0.0');
        setTotalPnL(0);
      }
    } catch (error) {
      setLiveBalance(0);
      setTotalTrades(0);
      setWinRate('0.0');
      setTotalPnL(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
    // Refresh every 5 seconds
    const interval = setInterval(refreshData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <main>
        <div className="space-y-2 mb-8">
          <h1 className="text-4xl font-bold text-foreground text-balance">Welcome Back</h1>
          <p className="text-muted-foreground">Manage your portfolio and trading positions</p>
        </div>

        {/* Balance Card */}
        <div className="mb-6">
          <div className="bg-card border border-border/50 rounded-xl p-8 hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 group">
            <p className="text-sm text-muted-foreground mb-4 group-hover:text-primary/70 transition-colors font-semibold">
              BALANCE
            </p>
            <h2 className="text-4xl font-bold mb-2 group-hover:text-primary transition-colors duration-300">
              {showBalance ? `$${liveBalance.toFixed(2)}` : '------'} <span className="text-xl text-muted-foreground">USD</span>
            </h2>
            <p className="text-sm text-muted-foreground mb-6 group-hover:text-accent transition-colors">
              {liveBalance === 0 ? 'Make your first deposit to start trading' : 'Your live trading balance'}
            </p>
            <div className="flex items-center justify-between">
              <div className="text-sm">
                <span className={`font-semibold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {totalPnL >= 0 ? '+' : ''}${totalPnL.toFixed(2)} USD
                </span>
                <span className="text-muted-foreground ml-2">Total P&L</span>
              </div>
              <button onClick={() => setShowBalance(!showBalance)}
                className="p-2 hover:bg-primary/10 rounded-lg transition">
                {showBalance ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Quick Actions - Open Trade & Deposit */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <Link href="/dashboard/trade" className="bg-card border border-border hover:border-primary/50 rounded-xl p-6 transition group">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition">Open Trade</h3>
              <TrendingUp className="text-primary" size={24} />
            </div>
            <p className="text-muted-foreground text-sm">Start a new trading position</p>
          </Link>

          <Link href="/dashboard/deposit" className="bg-card border border-border hover:border-primary/50 rounded-xl p-6 transition group">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition">Deposit Funds</h3>
              <Download className="text-primary" size={24} />
            </div>
            <p className="text-muted-foreground text-sm">Add funds to your account</p>
          </Link>
        </div>

        {/* Top Coins Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold text-foreground">Top Cryptocurrencies</h3>
            <Link href="/dashboard/market" className="text-sm text-primary hover:text-primary/80 font-semibold">
              View All →
            </Link>
          </div>
          <CoinListingSection />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition">
            <p className="text-muted-foreground text-sm mb-2">Total Trades</p>
            <p className="text-3xl font-bold text-foreground">{totalTrades}</p>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition group relative">
            <p className="text-muted-foreground text-sm mb-2 flex items-center">
              Win Rate
              <span className="text-xs text-muted-foreground ml-1 opacity-0 group-hover:opacity-100 transition" title="(Winning Trades / Total Trades) × 100">ⓘ</span>
            </p>
            <p className="text-3xl font-bold text-green-400">{winRate}%</p>
            <div className="hidden group-hover:block absolute top-full left-0 mt-2 bg-background border border-border rounded p-2 text-xs text-muted-foreground whitespace-nowrap z-10">
              (Wins / Total) × 100
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition group relative">
            <p className="text-muted-foreground text-sm mb-2 flex items-center">
              Total P&L
              <span className="text-xs text-muted-foreground ml-1 opacity-0 group-hover:opacity-100 transition" title="Sum of all trade profits and losses">ⓘ</span>
            </p>
            <p className={`text-3xl font-bold ${totalPnL >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              ${totalPnL.toFixed(2)}
            </p>
            <div className="hidden group-hover:block absolute top-full left-0 mt-2 bg-background border border-border rounded p-2 text-xs text-muted-foreground whitespace-nowrap z-10">
              Sum of all P/L
            </div>
          </div>
          <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 transition">
            <p className="text-muted-foreground text-sm mb-2">Status</p>
            <p className="text-3xl font-bold text-primary">Active</p>
          </div>
        </div>

        {/* Market Stats */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-foreground mb-4">Market Overview</h3>
          <MarketOverviewSection />
        </div>

        {/* Help Section */}
        <Link href="/dashboard/help"
          className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/30 rounded-xl p-8 hover:border-primary/50 transition group">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-2 group-hover:text-primary transition">Need Help?</h3>
              <p className="text-muted-foreground">Get started with our comprehensive trading guides and tutorials</p>
            </div>
            <ChevronRight className="text-primary group-hover:translate-x-2 transition" size={24} />
          </div>
        </Link>
      </main>
    </div>
  );
}
