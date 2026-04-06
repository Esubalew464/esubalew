'use client';

import React from "react";
import { useRouter, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  Users,
  DollarSign,
  BarChart3,
  KeyRound,
  LogOut,
  Menu,
  X,
  Home,
  Wallet,
} from 'lucide-react';


export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [isAuthed, setIsAuthed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Skip auth check for login page
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) {
      setIsAuthed(true);
      return;
    }
    // Verify admin session via server-side cookie
    fetch('/api/admin/auth')
      .then(r => r.json())
      .then(({ authenticated }) => {
        if (!authenticated) {
          router.push('/admin/login');
        } else {
          setIsAuthed(true);
        }
      })
      .catch(() => router.push('/admin/login'));
  }, [router, isLoginPage]);



  if (isLoginPage) {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch('/api/admin/auth', { method: 'DELETE' });
    router.push('/admin/login');
  };

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: Home, exact: true },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/balance', label: 'Balance Control', icon: DollarSign },
    { href: '/admin/trades', label: 'Trade Control', icon: BarChart3 },
    { href: '/admin/withdrawals', label: 'Withdrawals', icon: Wallet },
    { href: '/admin/change-password', label: 'Change Password', icon: KeyRound },
  ];

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;
    return pathname === href || pathname?.startsWith(href + '/');
  };

  if (!isAuthed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="mt-4 text-muted-foreground">Verifying access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside
        className={`w-64 bg-card border-r border-border transform transition-transform duration-300 fixed md:relative md:translate-x-0 z-40 h-screen flex flex-col ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-gradient-to-br from-destructive to-primary rounded-lg flex items-center justify-center">
              <Shield size={20} className="text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground">Admin Panel</h1>
              <p className="text-[10px] text-muted-foreground font-semibold">BIT TRADING</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href, item.exact);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group text-sm ${
                  active
                    ? 'bg-primary text-primary-foreground font-bold'
                    : 'text-muted-foreground hover:bg-primary/10 hover:text-primary font-semibold'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border shrink-0 space-y-2">
          <Link
            href="/dashboard/home"
            className="flex items-center gap-3 px-4 py-2 text-sm text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-all font-semibold"
          >
            <Home size={16} />
            <span>User Dashboard</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-lg transition-all font-semibold"
          >
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col w-full">
        {/* Top Bar */}
        <header className="border-b border-border bg-card sticky top-0 z-30 shrink-0">
          <div className="flex items-center justify-between h-14 px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
              >
                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
              <div className="flex items-center gap-2">
                <Shield size={16} className="text-destructive" />
                <span className="text-sm font-bold text-foreground">Admin Control Center</span>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground font-semibold">admin@bittrading.com</span>
              <div className="w-8 h-8 bg-gradient-to-br from-destructive to-primary rounded-full flex items-center justify-center text-primary-foreground font-bold text-xs">
                A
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

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 md:hidden z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}
