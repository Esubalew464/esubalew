'use client';

import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface PriceData {
  symbol: string;
  price: number;
  change24h: number;
  volume24h: number;
  marketCap: number;
}

const BINANCE_SYMBOLS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'PAXGUSDT'];
const SYMBOL_MAP: Record<string, string> = {
  BTCUSDT: 'BTC',
  ETHUSDT: 'ETH',
  SOLUSDT: 'SOL',
  PAXGUSDT: 'GOLD',
};

export default function HeaderPriceTicker() {
  const [prices, setPrices] = useState<PriceData[]>([
    { symbol: 'BTC',  price: 0, change24h: 0, volume24h: 0, marketCap: 0 },
    { symbol: 'ETH',  price: 0, change24h: 0, volume24h: 0, marketCap: 0 },
    { symbol: 'SOL',  price: 0, change24h: 0, volume24h: 0, marketCap: 0 },
    { symbol: 'GOLD', price: 0, change24h: 0, volume24h: 0, marketCap: 0 },
  ]);

  const fetchPrices = async () => {
    try {
      const qs = encodeURIComponent(JSON.stringify(BINANCE_SYMBOLS));
      const res = await fetch(`https://api.binance.com/api/v3/ticker/24hr?symbols=${qs}`, {
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data: any[] = await res.json();
      setPrices(
        data.map(d => ({
          symbol:    SYMBOL_MAP[d.symbol] ?? d.symbol,
          price:     parseFloat(d.lastPrice),
          change24h: parseFloat(d.priceChangePercent),
          volume24h: parseFloat(d.quoteVolume) / 1e9, // convert to billions
          marketCap: 0,
        }))
      );
    } catch {
      // silently keep last known prices
    }
  };

  useEffect(() => {
    fetchPrices();
    const interval = setInterval(fetchPrices, 30_000); // refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const displayPrices = prices.filter(p => p.price > 0);

  if (displayPrices.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-background via-card to-background border-b border-border overflow-hidden">
      <div className="relative h-12 flex items-center">
        <div className="flex animate-scroll whitespace-nowrap">
          {[...displayPrices, ...displayPrices].map((coin, idx) => (
            <div
              key={idx}
              className="flex items-center gap-6 px-8 min-w-fit hover:scale-105 transition-transform duration-300"
            >
              <div className="flex items-center gap-3">
                <span className="font-semibold text-foreground min-w-[50px]">{coin.symbol}</span>
                <span className="text-lg font-bold text-primary">
                  ${coin.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                <div className="flex items-center gap-1">
                  {coin.change24h >= 0 ? (
                    <>
                      <TrendingUp size={16} className="text-green-400" />
                      <span className="text-green-400 text-sm font-semibold">+{coin.change24h.toFixed(2)}%</span>
                    </>
                  ) : (
                    <>
                      <TrendingDown size={16} className="text-red-400" />
                      <span className="text-red-400 text-sm font-semibold">{coin.change24h.toFixed(2)}%</span>
                    </>
                  )}
                </div>
              </div>
              <div className="h-8 w-px bg-border" />
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>24h Vol: ${coin.volume24h.toFixed(1)}B</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style jsx>{`
        @keyframes scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        :global(.animate-scroll) {
          animation: scroll 30s linear infinite;
        }
        :global(.animate-scroll:hover) {
          animation-play-state: paused;
        }
      `}</style>
    </div>
  );
}
