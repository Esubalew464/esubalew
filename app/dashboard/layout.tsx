'use client';

import React from "react"
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  TrendingUp,
  BarChart3,
  Newspaper,
  Wallet,
  Menu,
  X,
  Bell,
  Settings,
  LogOut,
  ChevronDown,
  HelpCircle,
  CreditCard,
  History,
  ArrowRightLeft,
  Monitor,
  MessageCircle,
  Check,
  AlertCircle,
  Info,
} from 'lucide-react';
import { findUserByEmail, ensureDemoUserInRegistry } from '@/lib/admin-store';
import LiveChat from '@/components/LiveChat';
import { getCurrentSession } from '@/lib/session';

interface SystemMessage {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  timestamp: Date;
  read: boolean;
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isAuthed, setIsAuthed] = useState(false);
  const [userInitial, setUserInitial] = useState('U');
  const pathname = usePathname();
  const [systemMessages, setSystemMessages] = useState<SystemMessage[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);

  const navItems = [
    { href: '/dashboard/home', label: 'Home', icon: Home },
    { href: '/dashboard/market', label: 'Market', icon: BarChart3 },
    { href: '/dashboard/trade', label: 'Trade', icon: TrendingUp },
    { href: '/dashboard/demo-trade', label: 'Demo Trade', icon: Monitor },
    { href: '/dashboard/deposit', label: 'Deposit', icon: Wallet },
    { href: '/dashboard/withdraw', label: 'Withdraw', icon: CreditCard },
    { href: '/dashboard/transfer', label: 'Transfer', icon: ArrowRightLeft },
    { href: '/dashboard/transactions', label: 'Transactions', icon: CreditCard },
    { href: '/dashboard/trade-history', label: 'Trade History', icon: History },
    { href: '/dashboard/news', label: 'News', icon: Newspaper },
    { href: '/dashboard/settings', label: 'Settings', icon: Settings },
    { href: '/dashboard/help', label: 'Help', icon: HelpCircle },
  ];

  useEffect(() => {
    const initSession = async () => {
      try {
        // Try to get authenticated session first
        const authSession = await getCurrentSession();
        
        if (authSession && authSession.isAuthenticated) {
          // Authenticated with Supabase
          setIsAuthed(true);
          setUserInitial(authSession.user.email.charAt(0).toUpperCase());
        } else {
          // Use demo mode
          ensureDemoUserInRegistry();
          const authRaw = localStorage.getItem('bittrading_auth');
          if (!authRaw) {
            router.push('/auth/signin');
            return;
          }
          try {
            const auth = JSON.parse(authRaw);
            if (!auth.isAuthenticated) {
              router.push('/auth/signin');
              return;
            }
            setIsAuthed(true);
            // Get user initial
            if (auth.email) {
              const user = findUserByEmail(auth.email);
              if (user) {
                setUserInitial(user.firstName.charAt(0).toUpperCase());
              }
            }
          } catch {
            router.push('/auth/signin');
          }
        }
      } catch (error) {
        // Session init failed — fall back to localStorage
        ensureDemoUserInRegistry();
        const authRaw = localStorage.getItem('bittrading_auth');
        if (!authRaw) {
          router.push('/auth/signin');
          return;
        }
        try {
          const auth = JSON.parse(authRaw);
          if (auth.isAuthenticated) {
            setIsAuthed(true);
          } else {
            router.push('/auth/signin');
          }
        } catch {
          router.push('/auth/signin');
        }
      }
    };

    initSession();
  }, [router]);

  const isActive = (href: string) => {
    return pathname === href || pathname?.startsWith(href);
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // Logout API failure is non-critical — we still clear local state
    } finally {
      localStorage.removeItem('bittrading_auth');
      localStorage.removeItem('demo_session_id');
      router.push('/auth/signin');
      setTimeout(() => {
        window.location.href = '/auth/signin';
      }, 100);
    }
  };

  if (!isAuthed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="inline-block animate-spin">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full flex items-center justify-center text-white font-bold">
              ₿
            </div>
          </div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside
        className={`w-64 bg-card border-r border-border transform transition-transform duration-300 fixed md:relative md:translate-x-0 z-40 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2 mb-8">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-secondary rounded-lg flex items-center justify-center text-white font-bold">
              ₿
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              BIT TRADING
            </h1>
          </div>
        </div>

        <nav className="p-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 group ${
                  active
                    ? 'bg-primary text-white font-semibold shadow-lg shadow-primary/20'
                    : 'text-muted-foreground hover:bg-card hover:text-primary hover:font-semibold hover:shadow-md'
                }`}
              >
                <Icon
                  size={20}
                  className={`transition-transform duration-300 ${
                    active ? 'scale-110' : 'group-hover:scale-110'
                  }`}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col w-full">
        {/* Top Header */}
        <header className="border-b border-border bg-card shadow-sm sticky top-0 z-30">
          <div className="flex items-center justify-between h-16 px-6">
            {/* Left */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors duration-300"
              >
                {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
              <div className="text-xl font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent hidden md:block">
                BitTrading Dashboard
              </div>
            </div>

            {/* Right - Icons and Profile */}
            <div className="flex items-center gap-6">
              {/* Notifications */}
              <div className="relative">
                <button 
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-2 hover:bg-muted rounded-lg transition-all duration-300 relative group"
                >
                  <Bell size={20} className="text-muted-foreground group-hover:text-primary transition-colors" />
                  {systemMessages.filter(m => !m.read).length > 0 && (
                    <div className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full animate-pulse"></div>
                  )}
                </button>

                {/* Notifications Dropdown */}
                {showNotifications && (
                  <div className="absolute right-0 mt-2 w-96 bg-card border border-border rounded-lg shadow-xl opacity-100 visible z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-border">
                      <h3 className="font-semibold text-foreground">System Messages</h3>
                    </div>
                    {systemMessages.length === 0 ? (
                      <div className="p-4 text-center text-muted-foreground text-sm">No messages</div>
                    ) : (
                      <div className="space-y-1">
                        {systemMessages.map(msg => (
                          <div
                            key={msg.id}
                            className={`p-4 border-l-4 flex items-start gap-3 cursor-pointer hover:bg-muted transition ${
                              msg.type === 'success' ? 'border-green-500 bg-green-500/5' :
                              msg.type === 'error' ? 'border-destructive bg-destructive/5' :
                              msg.type === 'warning' ? 'border-yellow-500 bg-yellow-500/5' :
                              'border-primary bg-primary/5'
                            }`}
                            onClick={() => setSystemMessages(prev => 
                              prev.map(m => m.id === msg.id ? {...m, read: true} : m)
                            )}
                          >
                            <div>
                              {msg.type === 'success' && <Check size={20} className="text-green-500 mt-1 flex-shrink-0" />}
                              {msg.type === 'error' && <AlertCircle size={20} className="text-destructive mt-1 flex-shrink-0" />}
                              {msg.type === 'warning' && <AlertCircle size={20} className="text-yellow-500 mt-1 flex-shrink-0" />}
                              {msg.type === 'info' && <Info size={20} className="text-primary mt-1 flex-shrink-0" />}
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-sm text-foreground">{msg.title}</p>
                              <p className="text-xs text-muted-foreground mt-1">{msg.message}</p>
                              <p className="text-xs text-muted-foreground mt-2">
                                {msg.timestamp.toLocaleTimeString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Settings */}
              <Link href="/dashboard/settings" className="p-2 hover:bg-muted rounded-lg transition-all duration-300 group">
                <Settings
                  size={20}
                  className="text-muted-foreground group-hover:text-primary group-hover:rotate-90 transition-all duration-300"
                />
              </Link>

              {/* Profile Dropdown */}
              <div className="relative group">
                <button className="flex items-center gap-3 pl-4 border-l border-border group cursor-pointer hover:bg-muted rounded-lg px-3 py-2 transition-all duration-300">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white font-semibold">
                    {userInitial}
                  </div>
                  <ChevronDown
                    size={18}
                    className="text-muted-foreground group-hover:text-primary group-hover:rotate-180 transition-all duration-300"
                  />
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-card border border-border rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 z-50">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-destructive hover:bg-destructive/10 rounded-lg transition-colors first:rounded-t-lg last:rounded-b-lg"
                  >
                    <LogOut size={18} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Live Chat Widget - user-facing only */}
      <LiveChat />
    </div>
  );
}
