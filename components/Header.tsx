'use client';

import React from "react"

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, Menu, X } from 'lucide-react';
import { useCryptoPrices } from '@/hooks/use-crypto-prices';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { getOrCreateSession } from '@/lib/session';

export default function Header() {
  const router = useRouter();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const { prices } = useCryptoPrices();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const session = await getOrCreateSession();
    if (!session) {
      router.push('/auth/signin');
    } else if (searchQuery.trim()) {
      router.push(`/dashboard/market?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  // Build ticker data from real-time prices
  const tickerItems = [
    { symbol: 'BTC', icon: '₿', iconColor: 'text-orange-500', fallbackPrice: 77710.67, fallbackChange: 0.02 },
    { symbol: 'ETH', icon: 'Ξ', iconColor: 'text-blue-400', fallbackPrice: 2326.62, fallbackChange: -2.82 },
    { symbol: 'SOL', icon: 'S', iconColor: 'text-green-400', fallbackPrice: 103.27, fallbackChange: -1.74 },
    { symbol: 'XRP', icon: 'X', iconColor: 'text-cyan-400', fallbackPrice: 1.64, fallbackChange: 0.12 },
    { symbol: 'BNB', icon: 'B', iconColor: 'text-yellow-400', fallbackPrice: 580.0, fallbackChange: 0.45 },
  ];

  const getTickerData = (item: typeof tickerItems[0]) => {
    const apiData = prices[item.symbol];
    const price = apiData?.price || item.fallbackPrice;
    const change = apiData?.change24h ?? item.fallbackChange;
    const volume = apiData?.volume24h || 0;
    const marketCap = apiData?.marketCap || 0;
    return { price, change, volume, marketCap };
  };

  return (
    <>
      {/* Navigation Bar with integrated ticker */}
      <nav className="bg-card border-b border-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2 font-bold text-xl">
            <div className="text-secondary">▶</div>
            <span>
              BIT <span className="text-secondary">TRADING</span>
            </span>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-6">
            <div className="flex items-center gap-4 text-sm relative">
              <Link href="#" className="hover:text-primary transition hover:shadow-lg hover:shadow-primary/20 px-3 py-2 rounded-lg">
                Learn More
              </Link>
            </div>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex items-center gap-2 bg-input border border-border rounded-lg px-4 py-2 w-64 hover:border-primary/50 transition-colors">
              <Search size={18} className="text-muted-foreground" />
              <input
                type="text"
                placeholder="SOL/USDT"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent outline-none w-full text-sm"
              />
            </form>

            {/* Auth Buttons */}
            <div className="flex items-center gap-2">
              <Link
                href="/auth/signin"
                className="px-6 py-2 text-sm hover:text-primary transition"
              >
                Log In
              </Link>
              <Link
                href="/auth/signup"
                className="px-6 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition"
              >
                Sign Up
              </Link>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden bg-card border-t border-border p-4 space-y-4">
            <div className="space-y-3 text-sm">
              <Link href="#" className="block w-full text-left hover:text-primary transition px-3 py-2 rounded-lg hover:bg-primary/10">
                Learn More
              </Link>
            </div>
            <div className="flex items-center gap-2 bg-input border border-border rounded-lg px-3 py-2">
              <Search size={16} className="text-muted-foreground" />
              <input
                type="text"
                placeholder="SOL/USDT"
                className="bg-transparent outline-none w-full text-sm"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Link
                href="/auth/signin"
                className="flex-1 px-4 py-2 text-sm border border-primary text-primary rounded-lg hover:bg-primary hover:text-white transition text-center"
              >
                Log In
              </Link>
              <Link
                href="/auth/signup"
                className="flex-1 px-4 py-2 bg-gradient-to-r from-primary to-secondary text-white rounded-lg text-sm font-semibold hover:opacity-90 transition text-center"
              >
                Sign Up
              </Link>
            </div>
          </div>
        )}
      </nav>

      {/* Single Real-time Price Ticker */}
      <style>{`
        @keyframes scroll-ticker {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .ticker-animate {
          animation: scroll-ticker 30s linear infinite;
        }
        .ticker-animate:hover {
          animation-play-state: paused;
        }
      `}</style>
      <div className="bg-gradient-to-r from-background via-card to-background border-b border-border overflow-hidden">
        <div className="relative h-12 flex items-center">
          <div className="flex ticker-animate whitespace-nowrap">
            {[...tickerItems, ...tickerItems].map((item, idx) => {
              const data = getTickerData(item);
              return (
                <div key={idx} className="flex items-center gap-6 px-8 min-w-fit hover:scale-105 transition-transform duration-300">
                  <div className="flex items-center gap-3">
                    <span className={`${item.iconColor} font-bold`}>{item.icon}</span>
                    <span className="font-semibold text-foreground min-w-[50px]">{item.symbol}</span>
                    <span className="text-lg font-bold text-primary">
                      ${data.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <div className="flex items-center gap-1">
                      {data.change >= 0 ? (
                        <>
                          <TrendingUp size={16} className="text-green-400" />
                          <span className="text-green-400 text-sm font-semibold">{data.change.toFixed(2)}%</span>
                        </>
                      ) : (
                        <>
                          <TrendingDown size={16} className="text-red-400" />
                          <span className="text-red-400 text-sm font-semibold">{data.change.toFixed(2)}%</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="h-8 w-px bg-border" />
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {data.volume > 0 && <span>24h Vol: ${(data.volume / 1e9).toFixed(1)}B</span>}
                    {data.volume > 0 && data.marketCap > 0 && <span>{'·'}</span>}
                    {data.marketCap > 0 && <span>Market Cap: ${(data.marketCap / 1e9).toFixed(0)}B</span>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
