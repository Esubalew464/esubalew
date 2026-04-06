'use client';

import { useState, useEffect } from 'react';
import { Search, Download, TrendingUp, TrendingDown, Trophy, XCircle, Filter, BarChart3, Loader } from 'lucide-react';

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

export default function TradeHistoryPage() {
  const [trades, setTrades] = useState<TradeRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterResult, setFilterResult] = useState<'all' | 'win' | 'loss'>('all');
  const [filterDuration, setFilterDuration] = useState<'all' | '30' | '60' | '120' | '180'>('all');
  const [selectedTradeId, setSelectedTradeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch trades from Supabase
  useEffect(() => {
    const fetchTrades = async () => {
      try {
        const res = await fetch('/api/user/trades?type=live');
        if (!res.ok) throw new Error('Failed to fetch trades');
        const data = await res.json();
        setTrades(data || []);
      } catch {
        // silently ignore fetch errors
      } finally {
        setLoading(false);
      }
    };

    fetchTrades();
  }, []);

  const filteredTrades = trades.filter(trade => {
    const matchesSearch =
      trade.pair.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trade.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      trade.market.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesResult = filterResult === 'all' || trade.result === filterResult;
    const matchesDuration = filterDuration === 'all' || trade.duration.toString() === filterDuration;
    return matchesSearch && matchesResult && matchesDuration;
  });

  const totalTrades = filteredTrades.length;
  const totalWins = filteredTrades.filter(t => t.result === 'win').length;
  const totalLosses = filteredTrades.filter(t => t.result === 'loss').length;
  const winRate = totalTrades > 0 ? ((totalWins / totalTrades) * 100).toFixed(1) : '0.0';
  const totalProfit = filteredTrades.reduce((sum, t) => sum + t.profit, 0);
  const biggestWin = filteredTrades.filter(t => t.result === 'win').reduce((max, t) => Math.max(max, t.profit), 0);
  const biggestLoss = filteredTrades.filter(t => t.result === 'loss').reduce((min, t) => Math.min(min, t.profit), 0);

  const exportCSV = () => {
    const headers = 'ID,Pair,Market,Direction,Amount,Duration,Result,Profit,Date\n';
    const rows = filteredTrades.map(t =>
      `${t.id},${t.pair},${t.market},${t.direction},${t.amount},${t.duration}s,${t.result},${t.profit.toFixed(2)},${new Date(t.created_at).toLocaleString()}`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trade-history-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const selectedTrade = selectedTradeId ? filteredTrades.find(t => t.id === selectedTradeId) : null;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen gap-3">
        <Loader size={32} className="text-muted-foreground/30 animate-spin" />
        <p className="text-muted-foreground font-semibold">Loading trade history...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-foreground">Trade History</h1>
        <p className="text-muted-foreground">Complete record of all your binary options trades</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {[
          { label: 'Total Trades', value: totalTrades.toString(), icon: BarChart3, color: 'text-primary' },
          { label: 'Wins', value: totalWins.toString(), icon: Trophy, color: 'text-green-400' },
          { label: 'Losses', value: totalLosses.toString(), icon: XCircle, color: 'text-red-400' },
          { label: 'Win Rate', value: `${winRate}%`, icon: TrendingUp, color: 'text-accent' },
          { label: 'Total P&L', value: `$${totalProfit.toFixed(2)}`, icon: BarChart3, color: totalProfit >= 0 ? 'text-green-400' : 'text-red-400' },
          { label: 'Best Trade', value: `+$${biggestWin.toFixed(2)}`, icon: Trophy, color: 'text-green-400' },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-card border border-border rounded-xl p-4 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group"
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon size={14} className={`${stat.color} group-hover:scale-110 transition-transform`} />
                <p className="text-xs text-muted-foreground font-semibold">{stat.label}</p>
              </div>
              <p className={`text-xl font-bold ${stat.color} group-hover:scale-105 transition-transform inline-block`}>
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 relative min-w-48">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Search by pair, ID, or market..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all placeholder-muted-foreground text-foreground font-semibold text-sm"
            />
          </div>
          <button
            onClick={exportCSV}
            disabled={filteredTrades.length === 0}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-semibold hover:bg-secondary/80 transition-all flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>

        <div className="flex gap-6 flex-wrap">
          {/* Result Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-semibold">Result:</span>
            {(['all', 'win', 'loss'] as const).map(result => (
              <button
                key={result}
                onClick={() => setFilterResult(result)}
                className={`px-3 py-1 rounded-lg border text-xs font-bold transition-all capitalize ${
                  filterResult === result
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
                }`}
              >
                {result}
              </button>
            ))}
          </div>

          {/* Duration Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-semibold">Duration:</span>
            {(['all', '30', '60', '120', '180'] as const).map(dur => (
              <button
                key={dur}
                onClick={() => setFilterDuration(dur)}
                className={`px-3 py-1 rounded-lg border text-xs font-bold transition-all ${
                  filterDuration === dur
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
                }`}
              >
                {dur === 'all' ? 'All' : dur === '120' ? '2m' : dur === '180' ? '3m' : `${dur}s`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Trades Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg hover:shadow-primary/10 transition-all duration-300">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background/80 border-b border-border/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-muted-foreground uppercase">ID</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Pair</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Direction</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-muted-foreground uppercase">Amount</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Duration</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Result</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-muted-foreground uppercase">P&L</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Date</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {filteredTrades.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <BarChart3 size={40} className="text-muted-foreground/30" />
                      <p className="text-muted-foreground font-semibold">No trades found</p>
                      <p className="text-sm text-muted-foreground">
                        {trades.length === 0
                          ? 'Start trading to see your history here'
                          : 'Try adjusting your filters'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTrades.map(trade => (
                  <tr
                    key={trade.id}
                    className="border-b border-border/30 hover:bg-primary/5 transition-all duration-300 group"
                  >
                    <td className="px-4 py-3 text-xs font-semibold text-muted-foreground group-hover:text-foreground">
                      {trade.id.slice(-8)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-foreground group-hover:text-primary transition-colors">
                          {trade.pair}
                        </span>
                        <span className="text-xs text-muted-foreground">{trade.market}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${
                        trade.direction === 'up'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {trade.direction === 'up' ? (
                          <TrendingUp size={10} />
                        ) : (
                          <TrendingDown size={10} />
                        )}
                        {trade.direction.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-semibold text-foreground">
                      ${trade.amount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className="px-2 py-1 bg-secondary/20 text-secondary rounded-lg text-xs font-bold">
                        {trade.duration === 120 ? '2m' : trade.duration === 180 ? '3m' : `${trade.duration}s`}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
                        trade.result === 'win'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {trade.result === 'win' ? <Trophy size={10} /> : <XCircle size={10} />}
                        {trade.result.toUpperCase()}
                      </span>
                    </td>
                    <td className={`px-4 py-3 text-right text-sm font-bold ${
                      trade.profit >= 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {trade.profit >= 0 ? '+' : ''}${trade.profit.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(trade.created_at).toLocaleDateString()}
                      <p className="text-xs opacity-70">{new Date(trade.created_at).toLocaleTimeString()}</p>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={() => setSelectedTradeId(trade.id)}
                        className="px-3 py-1 bg-primary/20 text-primary rounded-lg text-xs font-semibold hover:bg-primary/30 transition-all"
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Footer */}
      {filteredTrades.length > 0 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <p>
            Showing <span className="font-bold text-foreground">{filteredTrades.length}</span> of{' '}
            <span className="font-bold text-foreground">{trades.length}</span> trades
          </p>
          <p>
            Net P&L:{' '}
            <span className={`font-bold ${totalProfit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
              {totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)}
            </span>
          </p>
        </div>
      )}

      {/* Trade Details Modal */}
      {selectedTrade && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            onClick={() => setSelectedTradeId(null)}
          />
          
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl max-w-lg w-full shadow-2xl animate-in fade-in scale-in max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-card border-b border-border p-4 md:p-6 flex items-center justify-between">
                <h2 className="text-xl md:text-2xl font-bold text-foreground">Trade Details</h2>
                <button
                  onClick={() => setSelectedTradeId(null)}
                  className="flex-shrink-0 p-2 text-muted-foreground hover:text-foreground hover:bg-background rounded-lg transition-all ml-2"
                >
                  <XCircle size={28} />
                </button>
              </div>

              <div className="p-4 md:p-6 space-y-4">
                <div className="flex justify-between items-center p-3 bg-background rounded-lg">
                  <span className="text-sm text-muted-foreground">Trade ID</span>
                  <span className="font-mono text-sm font-bold text-foreground">{selectedTrade.id}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Trading Pair</p>
                    <p className="font-bold text-lg text-foreground">{selectedTrade.pair}</p>
                  </div>
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Market</p>
                    <p className="font-bold text-foreground">{selectedTrade.market}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Direction</p>
                    <span className={`inline-block px-3 py-1 rounded-lg text-sm font-bold ${
                      selectedTrade.direction === 'up'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {selectedTrade.direction === 'up' ? '↑ UP' : '↓ DOWN'}
                    </span>
                  </div>
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Amount</p>
                    <p className="font-bold text-foreground">${selectedTrade.amount.toFixed(2)}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Duration</p>
                    <p className="font-bold text-foreground">
                      {selectedTrade.duration === 120 ? '2m' : selectedTrade.duration === 180 ? '3m' : `${selectedTrade.duration}s`}
                    </p>
                  </div>
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Result</p>
                    <span className={`inline-block px-2 py-1 rounded-lg text-xs font-bold ${
                      selectedTrade.result === 'win'
                        ? 'bg-green-500/20 text-green-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {selectedTrade.result.toUpperCase()}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4">
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-xs text-muted-foreground mb-1">Entry Price</p>
                    <p className="font-bold text-foreground">${selectedTrade.entry_price.toFixed(selectedTrade.entry_price > 100 ? 2 : 4)}</p>
                  </div>
                </div>

                <div className="p-3 bg-background rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Profit/Loss</p>
                  <p className={`font-bold text-lg ${selectedTrade.profit >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {selectedTrade.profit >= 0 ? '+' : ''}${selectedTrade.profit.toFixed(2)}
                  </p>
                </div>

                <div className="p-3 bg-background rounded-lg">
                  <p className="text-xs text-muted-foreground mb-1">Date & Time</p>
                  <p className="font-bold text-foreground">{new Date(selectedTrade.created_at).toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
