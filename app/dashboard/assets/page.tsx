'use client';

import { useState } from 'react';
import { TrendingUp, Send, Download, ArrowRightLeft, Eye, EyeOff, MoreHorizontal } from 'lucide-react';
import Link from 'next/link';

export default function AssetsPage() {
  const [showBalance, setShowBalance] = useState(true);
  const [assetType, setAssetType] = useState('all');

  const totalBalance = 0.00;
  const dailyChange = 0.00;
  const monthlyChange = 0.00;

  const assets = [
    {
      symbol: 'BTC',
      name: 'Bitcoin',
      amount: 0.0,
      value: 0.00,
      price: 77914.26,
      change24h: 0.05,
      change7d: 2.3,
      allocation: 0,
      color: 'from-orange-400 to-orange-600',
    },
    {
      symbol: 'ETH',
      name: 'Ethereum',
      amount: 0.0,
      value: 0.00,
      price: 2322.96,
      change24h: -2.98,
      change7d: -5.2,
      allocation: 0,
      color: 'from-blue-400 to-blue-600',
    },
    {
      symbol: 'USDC',
      name: 'USD Coin',
      amount: 0,
      value: 0.00,
      price: 1.00,
      change24h: 0.01,
      change7d: 0.02,
      allocation: 0,
      color: 'from-blue-300 to-blue-500',
    },
    {
      symbol: 'XRP',
      name: 'Ripple',
      amount: 0,
      value: 0.00,
      price: 1.6394,
      change24h: 0.12,
      change7d: 1.8,
      allocation: 0,
      color: 'from-blue-400 to-green-500',
    },
    {
      symbol: 'SOL',
      name: 'Solana',
      amount: 0,
      value: 0.00,
      price: 103.27,
      change24h: -1.74,
      change7d: 8.5,
      allocation: 0,
      color: 'from-purple-400 to-pink-600',
    },
    {
      symbol: 'USDT',
      name: 'Tether',
      amount: 0,
      value: 0.00,
      price: 0.998,
      change24h: -0.01,
      change7d: 0.01,
      allocation: 0,
      color: 'from-green-400 to-green-600',
    },
  ];

  const totalAllocated = assets.reduce((sum, asset) => sum + asset.allocation, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-white">My Assets</h1>
        <p className="text-muted-foreground">Manage and monitor your cryptocurrency portfolio</p>
      </div>

      {/* Portfolio Summary */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Total Balance */}
        <div className="bg-gradient-to-br from-primary/20 to-secondary/20 border border-primary/50 rounded-xl p-8 hover:border-primary hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 group">
          <p className="text-sm text-muted-foreground mb-2 group-hover:text-primary/70 font-semibold">
            TOTAL BALANCE
          </p>
          <h2 className="text-4xl font-bold mb-2 group-hover:text-primary transition-colors">
            {showBalance ? `$${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '••••••'}
          </h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-green-400 font-semibold group-hover:font-bold">+${dailyChange.toFixed(2)} today</p>
              <p className="text-xs text-muted-foreground">Monthly: +${monthlyChange.toFixed(2)}</p>
            </div>
            <button
              onClick={() => setShowBalance(!showBalance)}
              className="p-2 hover:bg-primary/20 rounded-lg transition-all group-hover:scale-110"
            >
              {showBalance ? (
                <Eye className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              ) : (
                <EyeOff className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
              )}
            </button>
          </div>
        </div>

        {/* Daily P&L */}
        <div className="bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/50 rounded-xl p-8 hover:border-green-500 hover:shadow-lg hover:shadow-green-500/20 transition-all duration-300 group">
          <p className="text-sm text-muted-foreground mb-2 group-hover:text-green-400/70 font-semibold">
            24H CHANGE
          </p>
          <h2 className="text-4xl font-bold text-green-400 mb-2 group-hover:text-green-300 group-hover:scale-110 transition-all inline-block">
            +${dailyChange.toFixed(2)}
          </h2>
          <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
            <span className="text-green-400 font-semibold">+0.02%</span> increase
          </p>
        </div>

        {/* Monthly P&L */}
        <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/50 rounded-xl p-8 hover:border-blue-500 hover:shadow-lg hover:shadow-blue-500/20 transition-all duration-300 group">
          <p className="text-sm text-muted-foreground mb-2 group-hover:text-blue-400/70 font-semibold">
            30D CHANGE
          </p>
          <h2 className="text-4xl font-bold text-blue-400 mb-2 group-hover:text-blue-300 group-hover:scale-110 transition-all inline-block">
            +${monthlyChange.toFixed(2)}
          </h2>
          <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors">
            <span className="text-blue-400 font-semibold">+0.65%</span> increase
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: Send, label: 'Deposit', color: 'from-blue-500 to-cyan-500', href: '/dashboard/deposit' },
          { icon: Download, label: 'Withdraw', color: 'from-purple-500 to-pink-500', href: '/dashboard/withdraw' },
          { icon: ArrowRightLeft, label: 'Transfer', color: 'from-green-500 to-emerald-500', href: '/dashboard/transfer' },
          { icon: TrendingUp, label: 'Trade', color: 'from-orange-500 to-yellow-500', href: '/dashboard/trade' },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Link
              key={action.label}
              href={action.href}
              className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/20 transition-all duration-300 group transform hover:scale-105 font-semibold hover:font-bold block"
            >
              <div className={`w-12 h-12 bg-gradient-to-br ${action.color} rounded-xl flex items-center justify-center mb-3 group-hover:scale-125 transition-transform`}>
                <Icon size={20} className="text-white" />
              </div>
              <p className="text-sm group-hover:text-primary transition-colors">
                {action.label}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Portfolio Allocation */}
      <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
        <h3 className="text-lg font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
          📊 Portfolio Allocation
        </h3>

        <div className="w-full h-4 bg-background rounded-full overflow-hidden mb-6 border border-border">
          <div className="h-full flex">
            {assets.map((asset) => (
              <div
                key={asset.symbol}
                className="transition-all hover:opacity-100 group"
                style={{
                  width: `${asset.allocation}%`,
                  background: `linear-gradient(90deg, var(--tw-gradient-stops))`,
                }}
                title={`${asset.symbol}: ${asset.allocation.toFixed(2)}%`}
              >
                <div
                  className={`bg-gradient-to-r ${asset.color} h-full hover:scale-110 transition-transform origin-center`}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {assets.map((asset) => (
            <div key={asset.symbol} className="text-center">
              <p className="text-xs font-bold text-foreground mb-1">{asset.symbol}</p>
              <p className="text-xs text-muted-foreground">{asset.allocation.toFixed(1)}%</p>
            </div>
          ))}
        </div>
      </div>

      {/* Assets Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-lg hover:shadow-xl hover:shadow-primary/10 transition-all duration-300">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                  ASSET
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                  AMOUNT
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                  PRICE
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                  VALUE
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                  24H
                </th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground hover:text-primary cursor-pointer transition-colors">
                  ACTION
                </th>
              </tr>
            </thead>
            <tbody>
              {assets.map((asset) => (
                <tr
                  key={asset.symbol}
                  className="border-b border-border/30 hover:bg-primary/5 transition-all duration-300 group"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 bg-gradient-to-br ${asset.color} rounded-full flex items-center justify-center text-white text-sm font-bold group-hover:scale-110 transition-transform`}>
                        {asset.symbol[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-foreground group-hover:text-primary group-hover:font-bold transition-all">
                          {asset.symbol}
                        </p>
                        <p className="text-xs text-muted-foreground">{asset.name}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-semibold text-foreground group-hover:text-primary transition-all">
                    {asset.amount.toLocaleString('en-US', { maximumFractionDigits: 8 })}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-semibold text-foreground group-hover:text-accent transition-all">
                    ${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-bold text-primary group-hover:text-secondary transition-all">
                    ${asset.value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <span
                      className={`px-3 py-1 rounded-lg text-sm font-semibold inline-block ${
                        asset.change24h >= 0
                          ? 'bg-green-500/20 text-green-500 group-hover:bg-green-500/30 group-hover:font-bold'
                          : 'bg-red-500/20 text-red-500 group-hover:bg-red-500/30 group-hover:font-bold'
                      }`}
                    >
                      {asset.change24h >= 0 ? '▲' : '▼'} {Math.abs(asset.change24h).toFixed(2)}%
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 hover:bg-primary/20 rounded-lg transition-all group-hover:scale-110">
                      <MoreHorizontal className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Holdings Summary */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Top Holdings */}
        <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
          <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            🏆 Top Holdings
          </h3>
          <div className="space-y-3">
            {assets.slice(0, 3).map((asset) => (
              <div
                key={asset.symbol}
                className="p-4 bg-card/50 border border-border/30 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 group cursor-pointer"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-foreground group-hover:text-primary group-hover:font-bold transition-all">
                    {asset.symbol}
                  </span>
                  <span className="text-primary font-bold group-hover:text-secondary transition-colors">
                    ${asset.value.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full h-2 bg-background rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${asset.color}`}
                    style={{ width: `${asset.allocation}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Market Overview */}
        <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
          <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            📈 Performance
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Best Performer', value: 'SOL', change: '+8.5%' },
              { label: 'Worst Performer', value: 'ETH', change: '-5.2%' },
              { label: 'Largest Holding', value: 'USDC', pct: '48.39%' },
            ].map((stat, i) => (
              <div
                key={i}
                className="p-4 bg-card/50 border border-border/30 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all duration-300 group"
              >
                <p className="text-sm text-muted-foreground mb-1 group-hover:text-primary/70 font-semibold">
                  {stat.label}
                </p>
                <p className="text-lg font-bold text-foreground group-hover:text-primary group-hover:font-bold transition-all">
                  {stat.value}
                  <span className="ml-2 text-primary group-hover:text-secondary transition-colors">
                    {stat.change || stat.pct}
                  </span>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
