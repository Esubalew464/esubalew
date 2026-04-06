'use client';

import { useState, useEffect } from 'react';
import { DollarSign, Plus, Minus, Check, AlertTriangle, RefreshCw, Loader } from 'lucide-react';

interface User {
  id: string;
  email: string;
  liveBalance: number;
}

interface BalanceAction {
  userId: string;
  userName: string;
  type: 'add' | 'remove' | 'set';
  amount: string;
}

export default function AdminBalancePage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState<BalanceAction | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      const response = await fetch('/api/admin/balance-users', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
        setErrorMsg(`Error: ${error.error || 'Failed to fetch users'}`);
        setUsers([]);
        return;
      }

      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
      setErrorMsg('');
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unknown error';
      setErrorMsg(`Error: ${errMsg}`);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const openAction = (user: User, type: 'add' | 'remove' | 'set') => {
    setAction({
      userId: user.id,
      userName: user.email,
      type,
      amount: '',
    });
    setConfirmOpen(false);
    setSuccessMsg('');
  };

  const executeAction = async () => {
    if (!action || !action.amount) return;
    const amount = parseFloat(action.amount);
    if (isNaN(amount) || amount <= 0) return;

    try {
      setSuccessMsg('');
      setErrorMsg('');
      
      const operation = action.type === 'set' ? 'set' : action.type === 'add' ? 'add' : 'subtract';
      
      const response = await fetch('/api/admin/balance', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: action.userId, amount, operation }),
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
        setErrorMsg(`Error: ${error.error || 'Failed to update balance'}`);
        setTimeout(() => setErrorMsg(''), 5000);
        return;
      }

      const typeLabel = action.type === 'add' ? 'Added' : action.type === 'remove' ? 'Removed' : 'Set';
      setSuccessMsg(`${typeLabel} $${amount.toFixed(2)} ${action.type === 'set' ? 'as' : action.type === 'add' ? 'to' : 'from'} ${action.userName}'s live account balance`);
      setAction(null);
      setConfirmOpen(false);
      
      // Refresh users after successful update
      setTimeout(() => {
        fetchUsers();
      }, 1000);

      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unknown error';
      setErrorMsg(`Error: ${errMsg}`);
      setTimeout(() => setErrorMsg(''), 5000);
    }
  };

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Balance Control</h1>
          <p className="text-muted-foreground text-sm mt-1">Add or remove funds from user live trading accounts</p>
        </div>
        <button 
          onClick={fetchUsers} 
          disabled={loading}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary disabled:opacity-50"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {errorMsg && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle size={18} className="text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-destructive">{errorMsg}</p>
          </div>
        </div>
      )}

      {successMsg && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-3">
          <Check size={18} className="text-green-400 shrink-0" />
          <p className="text-sm font-semibold text-green-400">{successMsg}</p>
        </div>
      )}

      {action && (
        <div className="bg-card border border-primary/30 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-foreground">
              {action.type === 'add' ? 'Add Funds' : action.type === 'remove' ? 'Remove Funds' : 'Set Balance'} - {action.userName}
            </h3>
            <button onClick={() => setAction(null)} className="text-muted-foreground hover:text-foreground text-sm font-semibold">
              Cancel
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative flex-1">
              <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input
                type="number"
                placeholder="Enter amount"
                value={action.amount}
                onChange={(e) => setAction({ ...action, amount: e.target.value })}
                className="w-full pl-9 pr-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none transition-all font-semibold"
                min="0"
                step="0.01"
              />
            </div>
            <span className="text-sm font-bold text-muted-foreground uppercase">USD</span>
          </div>

          <div className="flex gap-2 flex-wrap">
            {[50, 100, 500, 1000, 5000, 10000].map(amt => (
              <button
                key={amt}
                onClick={() => setAction({ ...action, amount: String(amt) })}
                className="px-3 py-1.5 bg-primary/10 border border-primary/20 rounded-lg text-xs font-bold text-primary hover:bg-primary/20 transition-all"
              >
                ${amt.toLocaleString()}
              </button>
            ))}
          </div>

          {!confirmOpen ? (
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={!action.amount || parseFloat(action.amount) <= 0}
              className={`w-full py-3 rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                action.type === 'remove'
                  ? 'bg-destructive text-destructive-foreground hover:bg-destructive/80'
                  : 'bg-primary text-primary-foreground hover:bg-primary/80'
              }`}
            >
              {action.type === 'add' ? 'Add' : action.type === 'remove' ? 'Remove' : 'Set'} ${action.amount || '0.00'}
            </button>
          ) : (
            <div className="bg-destructive/5 border border-destructive/20 rounded-lg p-4 space-y-3">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-destructive shrink-0" />
                <p className="text-sm font-semibold text-foreground">
                  Confirm: {action.type === 'add' ? 'Add' : action.type === 'remove' ? 'Remove' : 'Set'} ${parseFloat(action.amount || '0').toFixed(2)} {action.type === 'set' ? 'as' : action.type === 'add' ? 'to' : 'from'} {action.userName}'s live account balance?
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={executeAction}
                  className="flex-1 py-2 bg-destructive text-destructive-foreground rounded-lg font-bold hover:bg-destructive/80 transition-all text-sm"
                >
                  Confirm
                </button>
                <button
                  onClick={() => setConfirmOpen(false)}
                  className="flex-1 py-2 bg-card border border-border rounded-lg font-semibold text-muted-foreground hover:text-foreground transition-all text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="px-5 py-16 text-center flex flex-col items-center justify-center gap-3">
              <Loader size={32} className="text-muted-foreground/30 animate-spin" />
              <p className="text-muted-foreground font-semibold">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <DollarSign size={40} className="text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-semibold">No users found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-background/50">
                  <th className="px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">User</th>
                  <th className="px-5 py-3 text-right text-xs font-bold text-muted-foreground uppercase">Live Balance</th>
                  <th className="px-5 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id} className="border-b border-border/30 hover:bg-primary/5 transition-all">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                          {user.email.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">{user.email}</p>
                          <p className="text-xs text-muted-foreground">{user.id.slice(0, 8)}...</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <span className="text-sm font-bold text-foreground">
                        ${user.liveBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openAction(user, 'add')}
                          className="p-1.5 bg-green-500/10 text-green-400 rounded-lg hover:bg-green-500/20 transition-all"
                          title="Add funds"
                        >
                          <Plus size={14} />
                        </button>
                        <button
                          onClick={() => openAction(user, 'remove')}
                          className="p-1.5 bg-red-500/10 text-red-400 rounded-lg hover:bg-red-500/20 transition-all"
                          title="Remove funds"
                        >
                          <Minus size={14} />
                        </button>
                        <button
                          onClick={() => openAction(user, 'set')}
                          className="p-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all text-xs font-bold"
                          title="Set exact balance"
                        >
                          <DollarSign size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
