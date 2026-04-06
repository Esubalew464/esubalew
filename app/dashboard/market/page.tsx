'use client';

import { useState, useMemo, useEffect } from 'react';
import { Search, ChevronUp, ChevronDown, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface MarketData {
  symbol: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap?: number;
  rank: number;
  pair: string;
}

// Initial mock data for instant loading (real-time prices)
const INITIAL_MOCK_DATA: MarketData[] = [
  { symbol: 'BTC',  price:  74250.00, change24h: -2.10, high24h:  76000, low24h:  73100, volume24h: 31200000000, marketCap: 1465000000000, rank: 1,  pair: 'BTC/USDT'  },
  { symbol: 'ETH',  price:   1820.50, change24h: -3.40, high24h:   1900, low24h:   1790, volume24h: 12800000000, marketCap:  219000000000, rank: 2,  pair: 'ETH/USDT'  },
  { symbol: 'USDC', price:      1.00, change24h:  0.01, high24h:   1.01, low24h:   0.99, volume24h:  6100000000, marketCap:   28500000000, rank: 3,  pair: 'USDC/USDT' },
  { symbol: 'XRP',  price:      2.18, change24h: -1.80, high24h:   2.28, low24h:   2.14, volume24h:  1850000000, marketCap:  124000000000, rank: 4,  pair: 'XRP/USDT'  },
  { symbol: 'SOL',  price:    126.40, change24h: -4.20, high24h:    134, low24h:    123, volume24h:  2450000000, marketCap:   61000000000, rank: 5,  pair: 'SOL/USDT'  },
  { symbol: 'BNB',  price:    580.20, change24h: -1.50, high24h:    598, low24h:    572, volume24h:  1420000000, marketCap:   84000000000, rank: 6,  pair: 'BNB/USDT'  },
  { symbol: 'DOGE', price:     0.163, change24h: -3.80, high24h:  0.173, low24h:  0.158, volume24h:  1100000000, marketCap:   23900000000, rank: 7,  pair: 'DOGE/USDT' },
  { symbol: 'ADA',  price:      0.72, change24h: -2.30, high24h:   0.75, low24h:   0.70, volume24h:   530000000, marketCap:   25500000000, rank: 8,  pair: 'ADA/USDT'  },
  { symbol: 'AVAX', price:     18.90, change24h: -3.10, high24h:  19.80, low24h:  18.40, volume24h:   310000000, marketCap:    7800000000, rank: 9,  pair: 'AVAX/USDT' },
  { symbol: 'NEAR', price:      2.45, change24h: -2.60, high24h:   2.58, low24h:   2.38, volume24h:   145000000, marketCap:    2850000000, rank: 10, pair: 'NEAR/USDT' },
];

export default function MarketPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [cryptoData, setCryptoData] = useState<MarketData[]>(INITIAL_MOCK_DATA);
  const [loading, setLoading] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchPrices = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      setIsRefreshing(true);
      const response = await fetch('/api/prices');
      if (!response.ok) throw new Error('Failed to fetch prices');
      const prices = await response.json();

      const marketData: MarketData[] = (Array.isArray(prices) ? prices : []).map(
        (p: any, idx: number) => ({
          symbol: p.symbol || '',
          price: p.price || 0,
          change24h: p.change24h || 0,
          high24h: p.high24h || 0,
          low24h: p.low24h || 0,
          volume24h: p.volume24h || 0,
          marketCap: p.marketCap || 0,
          rank: idx + 1,
          pair: `${p.symbol || ''}/USDT`,
        })
      );

      setCryptoData(marketData);
      setLastUpdated(new Date());
    } catch {
      // keep existing data on error
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    // Fetch real prices immediately on mount (silent - show mock data while loading)
    fetchPrices(true);
    
    // Then refresh every 30 seconds for real-time updates
    const interval = setInterval(() => fetchPrices(true), 30000);
    return () => clearInterval(interval);
  }, []);

  const filteredData = useMemo(() => {
    let data = cryptoData;

    if (searchQuery) {
      data = data.filter(
        (c) =>
          c.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.pair.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (filterType === 'gainers') {
      data = data.filter((c) => c.change24h > 0);
    } else if (filterType === 'losers') {
      data = data.filter((c) => c.change24h < 0);
    }

    return data;
  }, [searchQuery, filterType, cryptoData]);

  const topGainers = useMemo(() => {
    return [...cryptoData]
      .filter((c) => c.change24h > 0)
      .sort((a, b) => b.change24h - a.change24h)
      .slice(0, 5);
  }, [cryptoData]);

  const topLosers = useMemo(() => {
    return [...cryptoData]
      .filter((c) => c.change24h < 0)
      .sort((a, b) => a.change24h - b.change24h)
      .slice(0, 5);
  }, [cryptoData]);

  const formatPrice = (price: number) => {
    if (price >= 1) {
      return `$${price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `$${price.toFixed(4)}`;
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1000000000) {
      return `$${(volume / 1000000000).toFixed(2)}B`;
    }
    if (volume >= 1000000) {
      return `$${(volume / 1000000).toFixed(2)}M`;
    }
    if (volume >= 1000) {
      return `$${(volume / 1000).toFixed(2)}K`;
    }
    return `$${volume.toFixed(2)}`;
  };

  const gainersCount = cryptoData.filter((c) => c.change24h > 0).length;
  const losersCount = cryptoData.filter((c) => c.change24h < 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 gap-4">
        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-foreground">Market Overview</h1>
          <p className="text-muted-foreground">
            Real-time cryptocurrency prices and trends
            {lastUpdated && (
              <span className="text-xs ml-3">
                Updated: {lastUpdated.toLocaleTimeString()}
              </span>
            )}
          </p>
        </div>
        <button
          onClick={() => fetchPrices(false)}
          disabled={isRefreshing}
          className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/80 transition-all disabled:opacity-50 flex items-center gap-2"
        >
          <RefreshCw size={18} className={isRefreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Search cryptocurrencies..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all duration-300 placeholder-muted-foreground text-foreground font-semibold"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {[
            { label: 'All', value: 'all' },
            { label: 'Gainers', value: 'gainers' },
            { label: 'Losers', value: 'losers' },
          ].map((filter) => (
            <button
              key={filter.value}
              onClick={() => setFilterType(filter.value)}
              className={`px-4 py-2 rounded-lg border transition-all duration-300 font-semibold ${
                filterType === filter.value
                  ? filter.value === 'gainers'
                    ? 'bg-green-500 border-green-500 text-white shadow-lg shadow-green-500/50 scale-105'
                    : filter.value === 'losers'
                    ? 'bg-red-500 border-red-500 text-white shadow-lg shadow-red-500/50 scale-105'
                    : 'bg-primary border-primary text-white shadow-lg shadow-primary/50 scale-105'
                  : 'border-border hover:border-primary/50 text-muted-foreground hover:text-primary hover:shadow-md'
              }`}
            >
              {filter.value === 'gainers' && <ChevronUp className="inline w-4 h-4 mr-1" />}
              {filter.value === 'losers' && <ChevronDown className="inline w-4 h-4 mr-1" />}
              {filter.label}
              {filter.value === 'gainers' && (
                <span className="ml-1 text-xs">({gainersCount})</span>
              )}
              {filter.value === 'losers' && (
                <span className="ml-1 text-xs">({losersCount})</span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Market Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-lg hover:shadow-xl hover:shadow-primary/10 transition-all duration-300">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">#</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">PAIR</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground">PRICE</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground">24H CHANGE</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hidden md:table-cell">24H HIGH</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hidden md:table-cell">24H LOW</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hidden lg:table-cell">24H VOLUME</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground">ACTION</th>
              </tr>
            </thead>
            <tbody>
              {loading && cryptoData.length === 0 ? (
                Array.from({ length: 8 }).map((_, i) => (
                  <tr key={i} className="border-b border-border/30">
                    <td className="px-6 py-4"><div className="h-4 w-6 bg-muted animate-pulse rounded" /></td>
                    <td className="px-6 py-4"><div className="h-4 w-24 bg-muted animate-pulse rounded" /></td>
                    <td className="px-6 py-4 text-right"><div className="h-4 w-20 bg-muted animate-pulse rounded ml-auto" /></td>
                    <td className="px-6 py-4 text-right"><div className="h-4 w-16 bg-muted animate-pulse rounded ml-auto" /></td>
                    <td className="px-6 py-4 text-right hidden md:table-cell"><div className="h-4 w-20 bg-muted animate-pulse rounded ml-auto" /></td>
                    <td className="px-6 py-4 text-right hidden md:table-cell"><div className="h-4 w-20 bg-muted animate-pulse rounded ml-auto" /></td>
                    <td className="px-6 py-4 text-right hidden lg:table-cell"><div className="h-4 w-20 bg-muted animate-pulse rounded ml-auto" /></td>
                    <td className="px-6 py-4 text-right"><div className="h-8 w-16 bg-muted animate-pulse rounded ml-auto" /></td>
                  </tr>
                ))
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground">
                    {filterType === 'gainers'
                      ? 'No gaining coins found'
                      : filterType === 'losers'
                      ? 'No losing coins found'
                      : 'No results found'}
                  </td>
                </tr>
              ) : (
                filteredData.map((crypto) => (
                  <tr
                    key={crypto.symbol}
                    className="border-b border-border/30 hover:bg-primary/5 transition-all duration-300 group cursor-pointer"
                  >
                    <td className="px-6 py-4 text-sm font-semibold text-muted-foreground group-hover:text-primary transition-all">
                      {crypto.rank}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform ${
                          crypto.change24h >= 0
                            ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                            : 'bg-gradient-to-br from-red-400 to-pink-500'
                        }`}>
                          {crypto.symbol[0]}
                        </div>
                        <div>
                          <p className="font-semibold text-foreground group-hover:text-primary transition-all">
                            {crypto.symbol}
                          </p>
                          <p className="text-xs text-muted-foreground">{crypto.pair}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-foreground group-hover:text-primary transition-all">
                      {formatPrice(crypto.price)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span
                        className={`px-3 py-1 rounded-lg text-sm font-semibold inline-block ${
                          crypto.change24h < 0
                            ? 'bg-red-500/20 text-red-500'
                            : 'bg-green-500/20 text-green-500'
                        }`}
                      >
                        {crypto.change24h < 0 ? '' : '+'}{crypto.change24h.toFixed(2)}%
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-foreground hidden md:table-cell">
                      {crypto.high24h > 0 ? formatPrice(crypto.high24h) : formatPrice(crypto.price * 1.02)}
                    </td>
                    <td className="px-6 py-4 text-right text-sm text-foreground hidden md:table-cell">
                      {crypto.low24h > 0 ? formatPrice(crypto.low24h) : formatPrice(crypto.price * 0.98)}
                    </td>
                    <td className="px-6 py-4 text-right text-sm font-semibold text-foreground group-hover:text-primary transition-all hidden lg:table-cell">
                      {formatVolume(crypto.volume24h)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href="/dashboard/trade"
                        className="px-4 py-2 bg-primary text-white rounded-lg text-sm font-semibold hover:bg-primary/80 hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 transform hover:scale-105 inline-block"
                      >
                        Trade
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Top Gainers & Losers - only show in "all" view */}
      {filterType === 'all' && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Top Gainers */}
          <div
            className="bg-card border border-border rounded-xl p-6 hover:border-green-500/50 hover:shadow-lg hover:shadow-green-500/10 transition-all duration-300 cursor-pointer"
            onClick={() => setFilterType('gainers')}
          >
            <h3 className="text-lg font-bold mb-4 text-green-400 flex items-center gap-2">
              <ChevronUp size={20} /> Top Gainers
              <span className="text-xs text-muted-foreground font-normal ml-auto">Click to filter</span>
            </h3>
            <div className="space-y-3">
              {topGainers.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No gainers right now</p>
              ) : (
                topGainers.map((token) => (
                  <div
                    key={token.symbol}
                    className="flex items-center justify-between p-4 bg-card/50 border border-border/30 rounded-lg hover:border-green-500/50 hover:bg-green-500/5 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform">
                        {token.symbol[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground group-hover:text-green-400 transition-all">
                          {token.symbol}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatPrice(token.price)}</p>
                      </div>
                    </div>
                    <span className="text-green-500 font-bold group-hover:text-green-400 transition-all">
                      +{token.change24h.toFixed(2)}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Top Losers */}
          <div
            className="bg-card border border-border rounded-xl p-6 hover:border-red-500/50 hover:shadow-lg hover:shadow-red-500/10 transition-all duration-300 cursor-pointer"
            onClick={() => setFilterType('losers')}
          >
            <h3 className="text-lg font-bold mb-4 text-red-400 flex items-center gap-2">
              <ChevronDown size={20} /> Top Losers
              <span className="text-xs text-muted-foreground font-normal ml-auto">Click to filter</span>
            </h3>
            <div className="space-y-3">
              {topLosers.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">No losers right now</p>
              ) : (
                topLosers.map((token) => (
                  <div
                    key={token.symbol}
                    className="flex items-center justify-between p-4 bg-card/50 border border-border/30 rounded-lg hover:border-red-500/50 hover:bg-red-500/5 transition-all duration-300 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-br from-red-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform">
                        {token.symbol[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground group-hover:text-red-400 transition-all">
                          {token.symbol}
                        </p>
                        <p className="text-xs text-muted-foreground">{formatPrice(token.price)}</p>
                      </div>
                    </div>
                    <span className="text-red-500 font-bold group-hover:text-red-400 transition-all">
                      {token.change24h.toFixed(2)}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Gainers-only expanded view */}
      {filterType === 'gainers' && topGainers.length > 0 && (
        <div className="bg-card border border-green-500/30 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-green-400 flex items-center gap-2">
              <ChevronUp size={20} /> All Gainers
            </h3>
            <button
              onClick={() => setFilterType('all')}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Show All
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {cryptoData
              .filter((c) => c.change24h > 0)
              .sort((a, b) => b.change24h - a.change24h)
              .map((token) => (
                <div
                  key={token.symbol}
                  className="flex items-center justify-between p-4 bg-card/50 border border-border/30 rounded-lg hover:border-green-500/50 hover:bg-green-500/5 transition-all duration-300 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform">
                      {token.symbol[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground group-hover:text-green-400 transition-all">{token.symbol}</p>
                      <p className="text-xs text-muted-foreground">{formatPrice(token.price)}</p>
                    </div>
                  </div>
                  <span className="text-green-500 font-bold">+{token.change24h.toFixed(2)}%</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Losers-only expanded view */}
      {filterType === 'losers' && topLosers.length > 0 && (
        <div className="bg-card border border-red-500/30 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-red-400 flex items-center gap-2">
              <ChevronDown size={20} /> All Losers
            </h3>
            <button
              onClick={() => setFilterType('all')}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Show All
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-3">
            {cryptoData
              .filter((c) => c.change24h < 0)
              .sort((a, b) => a.change24h - b.change24h)
              .map((token) => (
                <div
                  key={token.symbol}
                  className="flex items-center justify-between p-4 bg-card/50 border border-border/30 rounded-lg hover:border-red-500/50 hover:bg-red-500/5 transition-all duration-300 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-red-400 to-pink-500 rounded-full flex items-center justify-center text-white text-xs font-bold group-hover:scale-110 transition-transform">
                      {token.symbol[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-foreground group-hover:text-red-400 transition-all">{token.symbol}</p>
                      <p className="text-xs text-muted-foreground">{formatPrice(token.price)}</p>
                    </div>
                  </div>
                  <span className="text-red-500 font-bold">{token.change24h.toFixed(2)}%</span>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Trending Now */}
      {filterType === 'all' && cryptoData.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 hover:shadow-lg transition-all duration-300">
          <h3 className="text-lg font-bold mb-4 text-primary">
            Trending Now
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {cryptoData.slice(0, 5).map((token) => (
              <Link
                key={token.symbol}
                href="/dashboard/trade"
                className="bg-card/50 border border-border hover:border-primary/50 rounded-xl p-4 text-center transition-all duration-300 group hover:shadow-lg hover:shadow-primary/10 hover:bg-primary/5 transform hover:scale-105"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center mx-auto mb-3 group-hover:scale-125 transition-transform ${
                  token.change24h >= 0
                    ? 'bg-gradient-to-br from-green-400 to-emerald-500'
                    : 'bg-gradient-to-br from-red-400 to-pink-500'
                }`}>
                  <span className="text-white text-xs font-bold">{token.symbol[0]}</span>
                </div>
                <p className="font-semibold text-sm group-hover:text-primary transition-all">
                  {token.symbol}
                </p>
                <p className="text-xs text-muted-foreground mb-2 group-hover:text-foreground transition-colors">
                  {formatPrice(token.price)}
                </p>
                <p className={`text-xs font-semibold px-2 py-1 rounded inline-block ${
                  token.change24h >= 0
                    ? 'text-green-500 bg-green-500/10'
                    : 'text-red-500 bg-red-500/10'
                }`}>
                  {token.change24h >= 0 ? '+' : ''}{token.change24h.toFixed(2)}%
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
