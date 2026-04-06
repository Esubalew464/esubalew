'use client';

import { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, Clock, RefreshCw } from 'lucide-react';

interface WithdrawalRequest {
  id: string;
  user_id: string;
  userName?: string;
  userEmail?: string;
  coin?: string;
  amount: number;
  network?: string;
  address?: string;
  wallet_address?: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedAt?: string;
  created_at?: string;
  processedAt?: string;
}

export default function AdminWithdrawalsPage() {
  const [requests, setRequests] = useState<WithdrawalRequest[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedRequest, setSelectedRequest] = useState<WithdrawalRequest | null>(null);
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWithdrawals = async () => {
    try {
      const response = await fetch('/api/admin/withdrawals');
      const data = await response.json();
      if (!response.ok) {
        console.error('[Admin Withdrawals] API error:', data);
        setLoading(false);
        return;
      }

      const transformed = Array.isArray(data) ? data.map((w: any) => ({
        id: w.id,
        user_id: w.user_id,
        userName: w.userName || 'Unknown',
        userEmail: w.userEmail || 'N/A',
        coin: w.coin || 'USDT',
        amount: w.amount,
        network: w.network || 'N/A',
        address: w.wallet_address,
        wallet_address: w.wallet_address,
        status: w.status,
        created_at: w.created_at,
        account_id: w.account_id,
        requestedAt: w.created_at,
      })) : [];

      setRequests(transformed);
    } catch (err) {
      console.error('[Admin Withdrawals] Fetch failed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawals();
    const interval = setInterval(fetchWithdrawals, 5000);
    return () => clearInterval(interval);
  }, []);

  const filtered = requests.filter(r => {
    const matchesSearch =
      (r.userName?.toLowerCase().includes(search.toLowerCase()) || false) ||
      (r.userEmail?.toLowerCase().includes(search.toLowerCase()) || false) ||
      (r.coin?.toLowerCase().includes(search.toLowerCase()) || false);
    const matchesFilter = filter === 'all' || r.status === filter;
    return matchesSearch && matchesFilter;
  });

  const handleApprove = async () => {
    if (!selectedRequest) return;
    
    try {
      const response = await fetch('/api/admin/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ withdrawalId: selectedRequest.id, status: 'approved' }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(`Error: ${error.error || 'Failed to approve withdrawal'}`);
        return;
      }

      setRequests(requests.map(r =>
        r.id === selectedRequest.id ? { ...r, status: 'approved' } : r
      ));
      setSelectedRequest(null);
      setAction(null);
      alert('Withdrawal approved successfully and balance deducted from user account');
      setTimeout(() => fetchWithdrawals(), 1000);
    } catch (error) {
      alert(`Error: ${error instanceof Error ? error.message : 'Failed to approve withdrawal'}`);
    }
  };

  const handleReject = async () => {
    if (!selectedRequest) return;
    
    try {
      const response = await fetch('/api/admin/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ withdrawalId: selectedRequest.id, status: 'rejected' }),
      });

      if (!response.ok) {
        const error = await response.json();
        alert(`Error: ${error.error || 'Failed to reject withdrawal'}`);
        return;
      }

      setRequests(requests.map(r =>
        r.id === selectedRequest.id ? { ...r, status: 'rejected' } : r
      ));
      setSelectedRequest(null);
      setAction(null);
      alert('Withdrawal rejected successfully');
      setTimeout(() => fetchWithdrawals(), 1000);
    } catch (error) {
      alert(`Error: ${error instanceof Error ? error.message : 'Failed to reject withdrawal'}`);
    }
  };

  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedCount = requests.filter(r => r.status === 'approved').length;
  const rejectedCount = requests.filter(r => r.status === 'rejected').length;

  const handleRefresh = async () => {
    setLoading(true);
    await fetchWithdrawals();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Withdrawals</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage user withdrawal requests</p>
        </div>
        <button
          onClick={handleRefresh}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
          title="Refresh"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4">
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <Clock size={16} className="text-yellow-400" />
            <p className="text-xs text-muted-foreground font-semibold">Pending</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{pendingCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle size={16} className="text-green-400" />
            <p className="text-xs text-muted-foreground font-semibold">Approved</p>
          </div>
          <p className="text-2xl font-bold text-green-400">{approvedCount}</p>
        </div>
        <div className="bg-card border border-border rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <XCircle size={16} className="text-red-400" />
            <p className="text-xs text-muted-foreground font-semibold">Rejected</p>
          </div>
          <p className="text-2xl font-bold text-red-400">{rejectedCount}</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
          <input
            type="text"
            placeholder="Search by name, email, or coin..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none transition-all text-sm font-semibold"
          />
        </div>

        <div className="flex gap-2">
          {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all capitalize ${
                filter === f
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-card border border-border text-muted-foreground hover:border-primary/50 hover:text-primary'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Requests Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto -mx-4 md:mx-0">
          <table className="w-full min-w-max md:min-w-full">
            <thead>
              <tr className="border-b border-border bg-background/50">
                <th className="px-3 md:px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">User</th>
                <th className="hidden sm:table-cell px-3 md:px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Email</th>
                <th className="px-3 md:px-5 py-3 text-right text-xs font-bold text-muted-foreground uppercase">Amount</th>
                <th className="hidden md:table-cell px-3 md:px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Network</th>
                <th className="px-3 md:px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Status</th>
                <th className="hidden lg:table-cell px-3 md:px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Requested</th>
                <th className="px-3 md:px-5 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Action</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-3 md:px-5 py-16 text-center">
                    <Clock size={40} className="text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground font-semibold text-sm">No requests found</p>
                  </td>
                </tr>
              ) : (
                filtered.map(request => (
                  <tr key={request.id} className="border-b border-border/30 hover:bg-primary/5 transition-all">
                    <td className="px-3 md:px-5 py-4">
                      <div className="flex items-center gap-2 md:gap-3">
                        <div className="w-7 h-7 md:w-8 md:h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-xs flex-shrink-0">
                          {(request.userName || 'U').charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-xs md:text-sm text-foreground truncate">
                          {request.userName || 'User'}
                        </span>
                      </div>
                    </td>
                    <td className="hidden sm:table-cell px-3 md:px-5 py-4 text-xs md:text-sm text-muted-foreground truncate">{request.userEmail || '-'}</td>
                    <td className="px-3 md:px-5 py-4 text-right">
                      <span className="font-bold text-xs md:text-sm text-foreground">
                        {request.amount} {request.coin || 'USDT'}
                      </span>
                    </td>
                    <td className="hidden md:table-cell px-3 md:px-5 py-4 text-xs md:text-sm text-muted-foreground truncate">{request.network || '-'}</td>
                    <td className="px-3 md:px-5 py-4">
                      <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-bold inline-block whitespace-nowrap ${
                        request.status === 'pending'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : request.status === 'approved'
                            ? 'bg-green-500/20 text-green-400'
                            : 'bg-red-500/20 text-red-400'
                      }`}>
                        {request.status === 'pending' ? 'Pending' : request.status === 'approved' ? 'Approved' : 'Rejected'}
                      </span>
                    </td>
                    <td className="hidden lg:table-cell px-3 md:px-5 py-4 text-xs md:text-sm text-muted-foreground">
                      {new Date(request.created_at || request.requestedAt || Date.now()).toLocaleDateString()}
                      <p className="text-xs opacity-70">{new Date(request.created_at || request.requestedAt || Date.now()).toLocaleTimeString()}</p>
                    </td>
                    <td className="px-3 md:px-5 py-4 text-center">
                      <button
                        onClick={() => {
                          setSelectedRequest(request);
                          setAction(null);
                        }}
                        className={`px-2 md:px-3 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                          request.status === 'pending'
                            ? 'bg-primary/20 text-primary hover:bg-primary/30'
                            : 'bg-muted/20 text-muted-foreground cursor-not-allowed'
                        }`}
                        disabled={request.status !== 'pending'}
                      >
                        {request.status === 'pending' ? 'Review' : 'Done'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Review Modal */}
      {selectedRequest && (
        <>
          <div 
            className="fixed inset-0 bg-black/50 z-40 backdrop-blur-sm"
            onClick={() => setSelectedRequest(null)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="bg-card border border-border rounded-2xl p-6 md:p-8 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl md:text-2xl font-bold text-foreground mb-6">
              {action === null ? 'Review Withdrawal' : action === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
            </h2>

            {action === null && (
              <div className="space-y-4 mb-6">
                {/* Details */}
                <div className="space-y-3">
                  <div className="flex justify-between p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground text-sm">User</span>
                    <span className="font-bold text-foreground">{selectedRequest.userName || 'Unknown User'}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground text-sm">Email</span>
                    <span className="font-mono text-sm text-foreground">{selectedRequest.userEmail || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground text-sm">Amount</span>
                    <span className="font-bold text-foreground">{selectedRequest.amount || 0} {selectedRequest.coin || 'USDT'}</span>
                  </div>
                  <div className="flex justify-between p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground text-sm">Network</span>
                    <span className="font-semibold text-foreground">{selectedRequest.network || 'N/A'}</span>
                  </div>
                  <div className="p-3 bg-background rounded-lg">
                    <p className="text-muted-foreground text-xs mb-1">Withdrawal Address</p>
                    <p className="font-mono text-xs text-foreground break-all">{selectedRequest.address || selectedRequest.wallet_address || 'N/A'}</p>
                  </div>
                  <div className="flex justify-between p-3 bg-background rounded-lg">
                    <span className="text-muted-foreground text-sm">Requested</span>
                    <span className="text-foreground text-sm">{selectedRequest.created_at || selectedRequest.requestedAt ? new Date(selectedRequest.created_at || selectedRequest.requestedAt || '').toLocaleString() : 'N/A'}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3 md:gap-4 mt-6">
                  <button
                    onClick={() => setAction('approve')}
                    className="px-3 md:px-4 py-3 bg-green-500 text-white rounded-lg font-semibold text-sm md:text-base hover:bg-green-600 transition-all flex items-center justify-center gap-2"
                  >
                    <CheckCircle size={18} />
                    Approve
                  </button>
                  <button
                    onClick={() => setAction('reject')}
                    className="px-3 md:px-4 py-3 bg-red-500 text-white rounded-lg font-semibold text-sm md:text-base hover:bg-red-600 transition-all flex items-center justify-center gap-2"
                  >
                    <XCircle size={18} />
                    Reject
                  </button>
                </div>
              </div>
            )}

            {action === 'approve' && (
              <div className="space-y-4 mb-6">
                <p className="text-sm md:text-base text-muted-foreground">
                  Are you sure you want to approve this withdrawal of <span className="font-bold text-foreground">{selectedRequest.amount || 0} {selectedRequest.coin || 'USDT'}</span> to {selectedRequest.userName || 'this user'}?
                </p>
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3">
                  <p className="text-xs text-green-400 font-semibold">Address will receive: {selectedRequest.amount || 0} {selectedRequest.coin || 'USDT'}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 md:gap-4 mt-6">
                  <button
                    onClick={() => setAction(null)}
                    className="px-3 md:px-4 py-3 bg-muted text-muted-foreground rounded-lg font-semibold text-sm md:text-base hover:bg-muted/80 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleApprove}
                    className="px-3 md:px-4 py-3 bg-green-500 text-white rounded-lg font-semibold text-sm md:text-base hover:bg-green-600 transition-all"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}

            {action === 'reject' && (
              <div className="space-y-4 mb-6">
                <p className="text-sm md:text-base text-muted-foreground">
                  Are you sure you want to reject this withdrawal? Funds will remain in {selectedRequest.userName || 'this user'}'s account.
                </p>
                <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
                  <p className="text-xs text-red-400 font-semibold">User will be notified of the rejection</p>
                </div>
                <div className="grid grid-cols-2 gap-3 md:gap-4 mt-6">
                  <button
                    onClick={() => setAction(null)}
                    className="px-3 md:px-4 py-3 bg-muted text-muted-foreground rounded-lg font-semibold text-sm md:text-base hover:bg-muted/80 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleReject}
                    className="px-3 md:px-4 py-3 bg-red-500 text-white rounded-lg font-semibold text-sm md:text-base hover:bg-red-600 transition-all"
                  >
                    Confirm
                  </button>
                </div>
              </div>
            )}

            {action === null && (
              <button
                onClick={() => setSelectedRequest(null)}
                className="w-full py-3 bg-muted text-muted-foreground rounded-lg font-semibold text-sm md:text-base hover:bg-muted/80 transition-all"
              >
                Close
              </button>
            )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
