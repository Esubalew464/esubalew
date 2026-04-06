'use client';

import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, TrendingUp, TrendingDown, Shuffle, Check, BarChart3 } from 'lucide-react';
import { RegisteredUser, getRegisteredUsers, ensureDemoUserInRegistry } from '@/lib/admin-store';

export default function AdminTradesPage() {
  const [users, setUsers] = useState<RegisteredUser[]>([]);
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const isSavingRef = useRef(false); // Track if we're in the middle of saving a trade control change

  // Refresh - fetch all users and their trade modes from the database
  const handleRefresh = async () => {
    // Never overwrite state while a save is in progress
    if (isSavingRef.current) return;
    setLoading(true);

    try {
      const response = await fetch('/api/admin/users', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch users');
      }

      const allUsers = await response.json();

      // Fetch all trade modes in parallel
      const enrichedUsers = await Promise.all(
        allUsers.map(async (user: any) => {
          try {
            const tradeRes = await fetch(`/api/admin/trade-control?userId=${user.id}`, {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' },
            });
            const tradeData = await tradeRes.json();
            return {
              id: user.id,
              firstName: user.firstName || user.email?.split('@')[0] || 'User',
              lastName: user.lastName || '',
              email: user.email,
              totalTrades: user.totalTrades || 0,
              tradeControl: tradeData.mode || 'auto',
            };
          } catch {
            return {
              id: user.id,
              firstName: user.firstName || user.email?.split('@')[0] || 'User',
              lastName: user.lastName || '',
              email: user.email,
              totalTrades: user.totalTrades || 0,
              tradeControl: 'auto',
            };
          }
        })
      );

      // Only update state if no save happened while we were fetching
      if (!isSavingRef.current) {
        setUsers(enrichedUsers);
      }
    } catch (error) {
      if (!isSavingRef.current) {
        ensureDemoUserInRegistry();
        const registeredUsers = getRegisteredUsers();
        const enriched = await Promise.all(
          registeredUsers.map(async (user) => {
            try {
              const res = await fetch(`/api/admin/trade-control?userId=${user.id}`);
              const data = await res.json();
              return { ...user, tradeControl: data.mode || 'auto' };
            } catch {
              return { ...user, tradeControl: 'auto' };
            }
          })
        );
        setUsers(enriched);
      }
    }

    setLoading(false);
  };

  // Initial load only - runs once when component mounts
  useEffect(() => {
    handleRefresh();
  }, []);

  // Handle setting trade control mode
  const handleSetControl = async (user: RegisteredUser, control: 'auto' | 'win' | 'lose') => {
    // Prevent any refresh from overwriting this save
    isSavingRef.current = true;

    // Immediately update UI optimistically
    setUsers((prev) =>
      prev.map((u) => (u.id === user.id ? { ...u, tradeControl: control } : u))
    );
    setSuccessMsg(`Trade mode set to ${control.toUpperCase()} for ${user.email}`);

    try {
      const response = await fetch('/api/admin/trade-control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, mode: control }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        // Revert UI on actual server error
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, tradeControl: 'auto' } : u))
        );
        setSuccessMsg('');
        isSavingRef.current = false;
        return;
      }
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u.id === user.id ? { ...u, tradeControl: 'auto' } : u))
      );
      setSuccessMsg('');
      isSavingRef.current = false;
      return;
    }

    // Keep isSavingRef true for 5s so any accidental refresh can't overwrite
    setTimeout(() => {
      setSuccessMsg('');
      isSavingRef.current = false;
    }, 5000);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Trade Control</h1>
          <p className="text-muted-foreground text-sm mt-1">Control trade outcomes for each user</p>
        </div>
        <button
          onClick={() => handleRefresh()}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
        >
          <RefreshCw size={18} />
        </button>
      </div>

      {/* Info Banner */}
      <div className="bg-secondary/5 border border-secondary/20 rounded-xl p-4">
        <p className="text-sm text-muted-foreground">
          <span className="font-bold text-secondary">How it works:</span> Set a user&apos;s trade mode to force their next trades to{' '}
          <span className="font-bold text-green-400">WIN</span> or <span className="font-bold text-red-400">LOSE</span>. Set to{' '}
          <span className="font-bold text-muted-foreground">AUTO</span> for normal random outcome based on market simulation.{' '}
          This setting applies to <span className="font-bold text-foreground">both Live and Demo</span> accounts simultaneously — when a user is set to WIN, all trades they place on either account will win.
        </p>
      </div>

      {/* Success Message */}
      {successMsg && (
        <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
          <Check size={18} className="text-green-400 shrink-0" />
          <p className="text-sm font-semibold text-green-400">{successMsg}</p>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-background/50">
                <th className="px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">User</th>
                <th className="px-5 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Total Trades</th>
                <th className="px-5 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Current Mode</th>
                <th className="px-5 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Set Trade Result</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-16 text-center">
                    <BarChart3 size={40} className="text-muted-foreground/30 mx-auto mb-3" />
                    <p className="text-muted-foreground font-semibold">No users registered yet</p>
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id} className="border-b border-border/30 hover:bg-primary/5 transition-all">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                          {user.firstName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span className="text-sm font-bold text-foreground">{user.totalTrades}</span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          user.tradeControl === 'win'
                            ? 'bg-green-500/20 text-green-400'
                            : user.tradeControl === 'lose'
                              ? 'bg-red-500/20 text-red-400'
                              : 'bg-muted/30 text-muted-foreground'
                        }`}
                      >
                        {user.tradeControl.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => handleSetControl(user, 'win')}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                            user.tradeControl === 'win'
                              ? 'bg-green-500 text-primary-foreground shadow-lg shadow-green-500/30'
                              : 'bg-green-500/10 text-green-400 hover:bg-green-500/20 border border-green-500/20'
                          }`}
                        >
                          <TrendingUp size={14} />
                          WIN
                        </button>
                        <button
                          onClick={() => handleSetControl(user, 'lose')}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                            user.tradeControl === 'lose'
                              ? 'bg-red-500 text-primary-foreground shadow-lg shadow-red-500/30'
                              : 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                          }`}
                        >
                          <TrendingDown size={14} />
                          LOSE
                        </button>
                        <button
                          onClick={() => handleSetControl(user, 'auto')}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all ${
                            user.tradeControl === 'auto'
                              ? 'bg-muted text-foreground shadow-lg'
                              : 'bg-muted/20 text-muted-foreground hover:bg-muted/30 border border-border'
                          }`}
                        >
                          <Shuffle size={14} />
                          AUTO
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
