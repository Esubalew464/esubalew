'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { BarChart3, TrendingUp, TrendingDown } from 'lucide-react';
import { useCryptoPrices } from '@/hooks/use-crypto-prices';

interface CryptoAsset {
  symbol: string;
  name: string;
  price: string;
  change: number;
  icon: string;
  isPositive: boolean;
}

const assetConfig = [
  { symbol: 'BTC', name: 'Bitcoin', icon: '₿' },
  { symbol: 'ETH', name: 'Ethereum', icon: '⟠' },
  { symbol: 'SOL', name: 'Solana', icon: '◆' },
  { symbol: 'XRP', name: 'Ripple', icon: '⬢' },
  { symbol: 'ZEC', name: 'Zcash', icon: '⬡' },
  { symbol: 'NEAR', name: 'Near Protocol', icon: '◆' },
];

const topGainers = [
  { symbol: 'CREAMUSDT', price: '$2.10', change: 65.35 },
  { symbol: 'PNTUSDT', price: '$0.0390', change: 45.23 },
  { symbol: 'ZAMAUSDT', price: '$0.0312', change: 24.80 },
];

const newListings = [
  { symbol: 'ANKRUSDT', price: '$0.0051', change: -1.36 },
  { symbol: 'WANUSDT', price: '$0.0677', change: -1.17 },
  { symbol: 'BANDUSDT', price: '$0.2470', change: 0.0 },
];

function MiniChart() {
  return (
    <svg width="80" height="40" viewBox="0 0 80 40" className="w-20 h-10">
      <polyline
        points="0,30 10,25 20,28 30,20 40,22 50,15 60,18 70,12 80,14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

export default function LiveMarketData() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'all' | 'gainers' | 'losers'>('all');
  const [assets, setAssets] = useState<CryptoAsset[]>([]);
  const { prices } = useCryptoPrices();

  // Update assets whenever prices change
  useEffect(() => {
    const updatedAssets = assetConfig
      .map(config => {
        const priceData = prices[config.symbol];
        if (priceData) {
          return {
            symbol: config.symbol,
            name: config.name,
            price: `$${priceData.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
            change: priceData.change24h,
            icon: config.icon,
            isPositive: priceData.change24h >= 0,
          };
        }
        return null;
      })
      .filter((asset): asset is CryptoAsset => asset !== null);
    
    setAssets(updatedAssets);
  }, [prices]);

  const handleViewFullMarket = () => {
    const auth = localStorage.getItem('bittrading_auth');
    if (!auth) {
      router.push('/auth/signin');
    } else {
      router.push('/dashboard/market');
    }
  };

  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-lg mb-6">
            <BarChart3 size={18} className="text-primary" />
            <span className="text-sm">Live Market Data</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Catch Your Next Trading <span className="text-secondary">Opportunity</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Real-time market data and insights to help you make informed trading decisions
          </p>
        </div>

        {/* Market Table */}
        <div className="bg-card border border-border rounded-lg overflow-hidden mb-8">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left p-4 text-muted-foreground text-sm font-semibold">
                    ASSET
                  </th>
                  <th className="text-left p-4 text-muted-foreground text-sm font-semibold">
                    PRICE
                  </th>
                  <th className="text-left p-4 text-muted-foreground text-sm font-semibold">
                    24H CHANGE
                  </th>
                  <th className="text-left p-4 text-muted-foreground text-sm font-semibold">
                    CHART
                  </th>
                </tr>
              </thead>
              <tbody>
                {assets.map((asset) => (
                  <tr key={asset.symbol} className="border-b border-border hover:bg-background transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-sm">
                          {asset.icon}
                        </div>
                        <div>
                          <div className="font-semibold">{asset.symbol}</div>
                          <div className="text-xs text-muted-foreground">{asset.name}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 font-semibold">{asset.price}</td>
                    <td className="p-4">
                      <div
                        className={`flex items-center gap-1 ${
                          asset.isPositive ? 'text-accent' : 'text-destructive'
                        }`}
                      >
                        {asset.isPositive ? (
                          <TrendingUp size={16} />
                        ) : (
                          <TrendingDown size={16} />
                        )}
                        {asset.isPositive ? '+' : ''}{asset.change.toFixed(2)}%
                      </div>
                    </td>
                    <td className="p-4">
                      <div
                        className={`${
                          asset.isPositive ? 'text-accent' : 'text-destructive'
                        }`}
                      >
                        <MiniChart />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* View Full Market Button */}
        <div className="flex justify-center mb-16">
          <button 
            onClick={handleViewFullMarket}
            className="px-8 py-4 bg-gradient-to-r from-primary to-secondary text-white rounded-full font-semibold hover:opacity-90 transition cursor-pointer"
          >
            View Full Market Overview →
          </button>
        </div>

        {/* Top Gainers & New Listings */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Top Gainers */}
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-secondary/20 flex items-center justify-center">
                🏆
              </div>
              <h3 className="text-xl font-bold">Top Gainers</h3>
            </div>
            <div className="space-y-3">
              {topGainers.map((asset) => (
                <div key={asset.symbol} className="flex items-center justify-between p-3 rounded-lg hover:bg-background transition">
                  <div>
                    <div className="font-semibold">{asset.symbol}</div>
                    <div className="text-sm text-muted-foreground">{asset.price}</div>
                  </div>
                  <div className="text-accent flex items-center gap-1">
                    <TrendingUp size={16} />
                    +{asset.change.toFixed(2)}%
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* New Listings */}
          <div className="bg-card border border-border rounded-lg p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                🚀
              </div>
              <h3 className="text-xl font-bold">New Listings</h3>
            </div>
            <div className="space-y-3">
              {newListings.map((asset) => (
                <div key={asset.symbol} className="flex items-center justify-between p-3 rounded-lg hover:bg-background transition">
                  <div>
                    <div className="font-semibold">{asset.symbol}</div>
                    <div className="text-sm text-muted-foreground">{asset.price}</div>
                  </div>
                  <div
                    className={`flex items-center gap-1 ${
                      asset.change >= 0 ? 'text-accent' : 'text-destructive'
                    }`}
                  >
                    {asset.change >= 0 ? (
                      <TrendingUp size={16} />
                    ) : (
                      <TrendingDown size={16} />
                    )}
                    {asset.change >= 0 ? '+' : ''}{asset.change.toFixed(2)}%
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
