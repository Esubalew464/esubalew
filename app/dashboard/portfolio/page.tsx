'use client';

import { useState } from 'react';
import { TrendingUp, Download, Share2, Filter } from 'lucide-react';

export default function PortfolioPage() {
  const [timeRange, setTimeRange] = useState('1D');
  const [showChart, setShowChart] = useState(true);

  const portfolioMetrics = [
    { label: 'Total Return', value: '+$0.00', change: '+0.00%', color: 'from-green-500 to-emerald-500' },
    { label: 'Win Rate', value: '0.0%', change: 'No trades yet', color: 'from-blue-500 to-cyan-500' },
    { label: 'Sharpe Ratio', value: '0.00', change: 'Start trading', color: 'from-purple-500 to-pink-500' },
    { label: 'Max Drawdown', value: '0.0%', change: 'No trades', color: 'from-orange-500 to-yellow-500' },
  ];

  const transactions = [
    {
      id: 1,
      type: 'buy',
      pair: 'BTC/USDT',
      amount: 0.5,
      price: 77914.26,
      date: 'Jan 23, 2026',
      time: '02:34 PM',
      total: 38957.13,
      status: 'completed',
    },
    {
      id: 2,
      type: 'sell',
      pair: 'ETH/USDT',
      amount: 5.0,
      price: 2322.96,
      date: 'Jan 22, 2026',
      time: '11:20 AM',
      total: 11614.80,
      status: 'completed',
    },
    {
      id: 3,
      type: 'buy',
      pair: 'SOL/USDT',
      amount: 100,
      price: 103.27,
      date: 'Jan 20, 2026',
      time: '04:15 PM',
      total: 10327.00,
      status: 'completed',
    },
    {
      id: 4,
      type: 'buy',
      pair: 'XRP/USDT',
      amount: 5000,
      price: 1.6394,
      date: 'Jan 18, 2026',
      time: '09:45 AM',
      total: 8197.00,
      status: 'completed',
    },
    {
      id: 5,
      type: 'sell',
      pair: 'USDC/USDT',
      amount: 50000,
      price: 1.00,
      date: 'Jan 15, 2026',
      time: '03:22 PM',
      total: 50000.00,
      status: 'completed',
    },
  ];

  const performanceData = [
    { period: 'Jan 1', value: 205000 },
    { period: 'Jan 5', value: 204500 },
    { period: 'Jan 10', value: 206200 },
    { period: 'Jan 15', value: 205500 },
    { period: 'Jan 20', value: 206800 },
    { period: 'Jan 25', value: 206638 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-white">Portfolio Analysis</h1>
        <p className="text-muted-foreground">Track your investments and trading performance</p>
      </div>

      {/* Portfolio Metrics */}
      <div className="grid md:grid-cols-4 gap-4">
        {portfolioMetrics.map((metric) => (
          <div
            key={metric.label}
            className={`bg-gradient-to-br ${metric.color} opacity-20 border border-transparent rounded-xl p-6 hover:opacity-30 hover:border-white/50 hover:shadow-lg transition-all duration-300 group`}
            style={{
              background: `linear-gradient(135deg, rgba(${metric.color === 'from-green-500 to-emerald-500' ? '34,197,94' : metric.color === 'from-blue-500 to-cyan-500' ? '59,130,246' : metric.color === 'from-purple-500 to-pink-500' ? '168,85,247' : '249,115,22'}, 0.1), rgba(${metric.color === 'from-green-500 to-emerald-500' ? '5,150,105' : metric.color === 'from-blue-500 to-cyan-500' ? '0,200,255' : metric.color === 'from-purple-500 to-pink-500' ? '236,72,153' : '234,179,8'}, 0.05))`,
              borderImage: `linear-gradient(135deg, rgba(${metric.color === 'from-green-500 to-emerald-500' ? '34,197,94' : metric.color === 'from-blue-500 to-cyan-500' ? '59,130,246' : metric.color === 'from-purple-500 to-pink-500' ? '168,85,247' : '249,115,22'}, 0.3), rgba(${metric.color === 'from-green-500 to-emerald-500' ? '5,150,105' : metric.color === 'from-blue-500 to-cyan-500' ? '0,200,255' : metric.color === 'from-purple-500 to-pink-500' ? '236,72,153' : '234,179,8'}, 0.2)) 1`,
            }}
          >
            <p className="text-sm text-muted-foreground mb-2 group-hover:text-foreground font-semibold transition-colors">
              {metric.label}
            </p>
            <h3 className="text-3xl font-bold text-white group-hover:scale-110 transition-transform inline-block mb-2">
              {metric.value}
            </h3>
            <p className="text-xs text-muted-foreground group-hover:text-accent transition-colors group-hover:font-semibold">
              {metric.change}
            </p>
          </div>
        ))}
      </div>

      {/* Chart Section */}
      <div className="bg-card border border-border rounded-xl p-6 shadow-lg hover:shadow-xl hover:shadow-primary/10 transition-all duration-300">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Portfolio Performance
            </h3>
            <p className="text-sm text-muted-foreground mt-1">Track your portfolio value over time</p>
          </div>
          <div className="flex gap-2">
            {['1D', '1W', '1M', '3M', '1Y', 'ALL'].map((range) => (
              <button
                key={range}
                onClick={() => setTimeRange(range)}
                className={`px-3 py-1 rounded-lg text-sm font-semibold transition-all duration-300 hover:font-bold ${
                  range === timeRange
                    ? 'bg-primary text-white shadow-md shadow-primary/50'
                    : 'bg-background border border-border hover:border-primary/50 text-muted-foreground hover:text-primary'
                }`}
              >
                {range}
              </button>
            ))}
          </div>
        </div>

        {/* Simple Chart Visualization */}
        <div className="w-full h-64 bg-gradient-to-b from-slate-900/50 to-background rounded-lg border border-border flex items-end justify-between p-6 gap-2">
          {performanceData.map((data, i) => {
            const maxValue = Math.max(...performanceData.map((d) => d.value));
            const height = (data.value / maxValue) * 100;
            return (
              <div
                key={i}
                className="flex-1 h-full flex flex-col items-center justify-end group cursor-pointer"
              >
                <div
                  className="w-full bg-gradient-to-t from-primary to-secondary rounded-t-lg hover:from-secondary hover:to-primary transition-all duration-300 group-hover:shadow-lg group-hover:shadow-primary/50"
                  style={{ height: `${Math.max(height, 5)}%` }}
                />
                <span className="text-xs text-muted-foreground mt-2 group-hover:text-primary transition-colors font-semibold">
                  {data.period}
                </span>
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex justify-between text-xs text-muted-foreground">
          <span>Low: $205,000</span>
          <span>High: $206,800</span>
          <span>Avg: $206,188</span>
        </div>
      </div>

      {/* Trade Actions */}
      <div className="flex gap-4">
        <button className="flex-1 px-6 py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary/80 hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2">
          <Download size={20} /> Export Report
        </button>
        <button className="flex-1 px-6 py-3 bg-card border border-border text-foreground rounded-lg font-bold hover:border-primary/50 hover:text-primary hover:shadow-lg transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2">
          <Share2 size={20} /> Share Portfolio
        </button>
      </div>

      {/* Transaction History */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-lg hover:shadow-xl hover:shadow-primary/10 transition-all duration-300">
        <div className="p-6 border-b border-border">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Transaction History
            </h3>
            <button className="p-2 hover:bg-primary/20 rounded-lg transition-all">
              <Filter size={20} className="text-muted-foreground hover:text-primary" />
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-card/50">
                <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">TYPE</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">PAIR</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground">AMOUNT</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground">PRICE</th>
                <th className="px-6 py-4 text-right text-sm font-semibold text-muted-foreground">TOTAL</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-muted-foreground">DATE</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-muted-foreground">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id} className="border-b border-border/30 hover:bg-primary/5 transition-all duration-300 group">
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-bold inline-block group-hover:font-bold group-hover:scale-110 transition-all ${
                        tx.type === 'buy'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {tx.type === 'buy' ? '↓ Buy' : '↑ Sell'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-foreground group-hover:text-primary group-hover:font-bold transition-all">
                      {tx.pair}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-semibold text-foreground group-hover:text-accent transition-all">
                    {tx.amount.toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-semibold text-foreground group-hover:text-accent transition-all">
                    ${tx.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-bold text-primary group-hover:text-secondary transition-all">
                    ${tx.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-sm text-muted-foreground group-hover:text-foreground transition-colors">
                    {tx.date}
                    <p className="text-xs text-muted-foreground">{tx.time}</p>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="px-3 py-1 bg-green-500/20 text-green-400 text-xs font-bold rounded-full group-hover:font-bold">
                      ✓ {tx.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Stats */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Trading Stats */}
        <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
          <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            📊 Trading Stats
          </h3>
          <div className="space-y-3">
            {[
              { label: 'Total Trades', value: '42' },
              { label: 'Winning Trades', value: '28' },
              { label: 'Losing Trades', value: '14' },
              { label: 'Avg Win', value: '$125.50' },
              { label: 'Avg Loss', value: '-$45.20' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="flex items-center justify-between p-3 bg-card/50 border border-border/30 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all group"
              >
                <span className="text-sm text-muted-foreground group-hover:text-primary font-semibold transition-colors">
                  {stat.label}
                </span>
                <span className="font-bold text-primary group-hover:text-secondary group-hover:text-lg transition-all">
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
          <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
            🔥 Recent Activity
          </h3>
          <div className="space-y-3">
            {[
              { time: '2 hours ago', event: 'Bought 0.5 BTC' },
              { time: '5 hours ago', event: 'Sold 5.0 ETH' },
              { time: '1 day ago', event: 'Bought 100 SOL' },
              { time: '2 days ago', event: 'Bought 5000 XRP' },
              { time: '3 days ago', event: 'Portfolio rebalanced' },
            ].map((activity, i) => (
              <div
                key={i}
                className="p-3 bg-card/50 border border-border/30 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all group"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-foreground group-hover:text-primary group-hover:font-semibold transition-all">
                    {activity.event}
                  </p>
                  <span className="text-xs text-muted-foreground group-hover:text-accent transition-colors font-semibold">
                    {activity.time}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
