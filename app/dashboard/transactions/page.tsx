'use client';

import { useState, useEffect } from 'react';
import { ArrowUpRight, ArrowDownLeft, ArrowLeftRight, Search, Download, Filter, Loader, RefreshCw } from 'lucide-react';

interface Transaction {
  id: string;
  user_id: string;
  type: 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out';
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  description: string;
  method: string;
  created_at: string;
}

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'deposit' | 'withdrawal' | 'transfer'>('all');
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Manual refresh function
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch('/api/user/transactions');
      const data = res.ok ? await res.json() : [];
      const sorted = [...(data || [])].sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      setTransactions(sorted);
    } catch {
      // silently ignore fetch errors
    } finally {
      setRefreshing(false);
    }
  };

  // Fetch transactions from Supabase
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await fetch('/api/user/transactions');
        const data = res.ok ? await res.json() : [];
        const sorted = [...(data || [])].sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setTransactions(sorted);
      } catch {
        // silently ignore fetch errors
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
    
    // Auto-refresh every 2 seconds to show new transactions immediately
    const interval = setInterval(fetchTransactions, 2000);
    
    return () => clearInterval(interval);
  }, []);

  const filteredTransactions = transactions.filter(tx => {
    const matchesSearch =
      tx.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.method.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tx.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = filterType === 'all'
      || tx.type === filterType
      || (filterType === 'transfer' && (tx.type === 'transfer_in' || tx.type === 'transfer_out'));
    const matchesStatus = filterStatus === 'all' || tx.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  const totalDeposits = filteredTransactions
    .filter(t => t.type === 'deposit' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  const totalWithdrawals = filteredTransactions
    .filter(t => t.type === 'withdrawal' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);
  const pendingAmount = filteredTransactions
    .filter(t => t.status === 'pending')
    .reduce((sum, t) => sum + t.amount, 0);

  const exportCSV = () => {
    const headers = 'ID,Type,Amount,Status,Method,Description,Date\n';
    const rows = filteredTransactions.map(tx =>
      `${tx.id},${tx.type},${tx.amount},${tx.status},${tx.method},${tx.description},${new Date(tx.created_at).toLocaleString()}`
    ).join('\n');
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen gap-3">
        <Loader size={32} className="text-muted-foreground/30 animate-spin" />
        <p className="text-muted-foreground font-semibold">Loading transactions...</p>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500/20 text-green-400 border-green-500/30';
      case 'pending':
        return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30';
      case 'failed':
        return 'bg-red-500/20 text-red-400 border-red-500/30';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-foreground">Transactions</h1>
        <p className="text-muted-foreground">View all your deposits and withdrawals</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground font-semibold">Total Deposits</p>
            <ArrowDownLeft size={20} className="text-green-400" />
          </div>
          <p className="text-3xl font-bold text-green-400">${totalDeposits.toFixed(2)}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground font-semibold">Total Withdrawals</p>
            <ArrowUpRight size={20} className="text-red-400" />
          </div>
          <p className="text-3xl font-bold text-red-400">${totalWithdrawals.toFixed(2)}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-muted-foreground font-semibold">Pending Amount</p>
            <Filter size={20} className="text-yellow-400" />
          </div>
          <p className="text-3xl font-bold text-yellow-400">${pendingAmount.toFixed(2)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex-1 relative min-w-48">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Search by method, description, or ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all placeholder-muted-foreground text-foreground font-semibold text-sm"
            />
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="px-4 py-2 bg-primary text-white rounded-lg font-semibold hover:bg-primary/90 transition-all flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? 'animate-spin' : ''} /> Refresh
          </button>
          <button
            onClick={exportCSV}
            disabled={filteredTransactions.length === 0}
            className="px-4 py-2 bg-secondary text-secondary-foreground rounded-lg font-semibold hover:bg-secondary/80 transition-all flex items-center gap-2 text-sm disabled:opacity-50"
          >
            <Download size={16} /> Export CSV
          </button>
        </div>

        <div className="flex gap-6 flex-wrap">
          {/* Type Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-semibold">Type:</span>
            {(['all', 'deposit', 'withdrawal', 'transfer'] as const).map(type => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3 py-1 rounded-lg border text-xs font-bold transition-all capitalize ${
                  filterType === type
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
                }`}
              >
                {type}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground font-semibold">Status:</span>
            {(['all', 'completed', 'pending', 'failed'] as const).map(status => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-3 py-1 rounded-lg border text-xs font-bold transition-all capitalize ${
                  filterStatus === status
                    ? 'bg-primary border-primary text-primary-foreground'
                    : 'border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-card border border-border rounded-xl overflow-hidden hover:shadow-lg hover:shadow-primary/10 transition-all duration-300">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-background/80 border-b border-border/50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-muted-foreground uppercase">ID</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Type</th>
                <th className="px-4 py-3 text-right text-xs font-bold text-muted-foreground uppercase">Amount</th>
                <th className="px-4 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Status</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Method</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Description</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Date</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-16 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Filter size={40} className="text-muted-foreground/30" />
                      <p className="text-muted-foreground font-semibold">No transactions found</p>
                      <p className="text-sm text-muted-foreground">
                        {transactions.length === 0
                          ? 'No transactions yet'
                          : 'Try adjusting your filters'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTransactions.map(tx => (
                  <tr
                    key={tx.id}
                    className="border-b border-border/30 hover:bg-primary/5 transition-all duration-300 group"
                  >
                    <td className="px-4 py-3 text-xs font-semibold text-muted-foreground group-hover:text-foreground">
                      {tx.id.slice(-8)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold ${
                        tx.type === 'deposit' || tx.type === 'transfer_in'
                          ? 'bg-green-500/20 text-green-400'
                          : tx.type === 'transfer_out'
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}>
                        {tx.type === 'deposit' || tx.type === 'transfer_in' ? (
                          <ArrowDownLeft size={10} />
                        ) : tx.type === 'transfer_out' ? (
                          <ArrowLeftRight size={10} />
                        ) : (
                          <ArrowUpRight size={10} />
                        )}
                        {tx.type === 'transfer_in' ? 'TRANSFER IN' : tx.type === 'transfer_out' ? 'TRANSFER OUT' : tx.type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-foreground">
                      ${tx.amount.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`inline-block px-3 py-1 rounded-lg border text-xs font-bold capitalize ${getStatusColor(tx.status)}`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-foreground font-semibold">
                      {tx.method}
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {tx.description}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(tx.created_at).toLocaleDateString()}
                      <p className="text-xs opacity-70">{new Date(tx.created_at).toLocaleTimeString()}</p>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Summary Footer */}
      {filteredTransactions.length > 0 && (
        <div className="text-sm text-muted-foreground">
          <p>
            Showing <span className="font-bold text-foreground">{filteredTransactions.length}</span> of{' '}
            <span className="font-bold text-foreground">{transactions.length}</span> transactions
          </p>
        </div>
      )}
    </div>
  );
}
