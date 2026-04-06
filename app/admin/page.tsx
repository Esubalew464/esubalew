'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Users,
  DollarSign,
  TrendingUp,
  KeyRound,
  ArrowRight,
  Loader,
} from 'lucide-react';

interface DashboardData {
  totalUsers: number;
  totalLiveBalance: number;
  recentUsers: { email: string; liveBalance: number; createdAt?: string }[];
}

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData>({
    totalUsers: 0,
    totalLiveBalance: 0,
    recentUsers: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch real data from the admin dashboard API backed by Supabase
      const res = await fetch('/api/admin/dashboard');
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        throw new Error(errBody.error || `HTTP ${res.status}`);
      }
      const json = await res.json();

      setData({
        totalUsers: json.totalUsers || 0,
        totalLiveBalance: json.totalLiveBalance || 0,
        recentUsers: json.recentUsers || [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 10000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64 gap-3">
        <Loader size={32} className="text-muted-foreground/30 animate-spin" />
        <p className="text-muted-foreground font-semibold">Loading dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-6 text-center">
        <p className="text-sm font-semibold text-destructive">Error loading dashboard</p>
        <p className="text-xs text-destructive/70 mt-2">{error}</p>
      </div>
    );
  }

  if (!data || loading && data.totalUsers === 0) return null;

  const stats = [
    {
      label: 'Total Users',
      value: data.totalUsers.toString(),
      icon: Users,
      color: 'text-primary',
      bg: 'bg-primary/10 border-primary/20',
      href: '/admin/users',
    },
    {
      label: 'Live Balances',
      value: `$${data.totalLiveBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: 'text-green-400',
      bg: 'bg-green-500/10 border-green-500/20',
      href: '/admin/balance',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of platform activity and user management</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className={`${stat.bg} border rounded-xl p-5 hover:shadow-lg transition-all duration-200 group block`}
            >
              <div className="flex items-center justify-between mb-3">
                <Icon size={20} className={`${stat.color} group-hover:scale-110 transition-transform`} />
                <ArrowRight size={14} className="text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>
              <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground font-semibold mt-1">{stat.label}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-foreground">Recent Users</h2>
            <Link href="/admin/users" className="text-xs text-primary font-semibold hover:underline">View All</Link>
          </div>
          {data.recentUsers.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No users registered yet.</p>
          ) : (
            <div className="space-y-3">
              {data.recentUsers.map((user) => (
                <div key={user.email} className="flex items-center justify-between p-3 bg-background/50 rounded-lg border border-border/50 hover:border-primary/30 transition-all">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary font-bold text-xs">
                      {user.email.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{user.email}</p>
                      {user.createdAt && <p className="text-xs text-muted-foreground">{new Date(user.createdAt).toLocaleDateString()}</p>}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-foreground">${user.liveBalance.toFixed(2)}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <h2 className="font-bold text-foreground mb-4">Quick Actions</h2>
          <div className="space-y-3">
            {[
              { label: 'Manage User Balances', desc: 'Add or remove funds from live accounts', href: '/admin/balance', icon: DollarSign, color: 'text-green-400' },
              { label: 'Control Trade Results', desc: 'Set win/lose/auto for user trades', href: '/admin/trades', icon: TrendingUp, color: 'text-secondary' },
              { label: 'Change Admin Password', desc: 'Update your admin panel password', href: '/admin/change-password', icon: KeyRound, color: 'text-primary' },
            ].map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex items-center gap-4 p-4 bg-background/50 rounded-lg border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all group block"
                >
                  <div className={`w-10 h-10 rounded-lg bg-card border border-border flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <Icon size={18} className={action.color} />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-foreground group-hover:text-primary transition-colors">{action.label}</p>
                    <p className="text-xs text-muted-foreground">{action.desc}</p>
                  </div>
                  <ArrowRight size={16} className="text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
