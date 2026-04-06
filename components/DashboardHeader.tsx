'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Bell, Settings, LogOut, Menu, X, ChevronDown } from 'lucide-react';

const navItems = [
  { label: 'Home', href: '/dashboard' },
  { label: 'Trade', href: '/dashboard/trade' },
  { label: 'Market', href: '/dashboard/market' },
  { label: 'News', href: '/dashboard/news' },
  { label: 'Assets', href: '/dashboard/assets' },
];

export default function DashboardHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-50 bg-gradient-to-b from-card to-card/80 border-b border-border backdrop-blur-md">
        <div className="max-w-full px-4 sm:px-6 lg:px-8">
          {/* Top Bar */}
          <div className="h-16 flex items-center justify-between">
            {/* Logo */}
            <Link href="/dashboard" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center font-bold text-white text-sm group-hover:scale-110 transition-transform">
                B
              </div>
              <span className="hidden sm:inline font-bold text-lg">
                <span className="text-primary">BIT</span>
                <span className="text-secondary"> TRADING</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8 flex-1 ml-12">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors relative group font-medium"
                >
                  {item.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-primary to-secondary group-hover:w-full transition-all duration-300" />
                </Link>
              ))}
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-4">
              {/* Notifications */}
              <div className="relative">
                <button
                  onClick={() => setNotificationOpen(!notificationOpen)}
                  className="p-2 hover:bg-primary/20 rounded-lg transition-all group relative"
                >
                  <Bell className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-secondary rounded-full animate-pulse" />
                </button>
                {notificationOpen && (
                  <div className="absolute top-12 right-0 w-80 bg-card border border-border rounded-xl shadow-2xl p-4">
                    <div className="text-sm font-semibold mb-3">Notifications</div>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      <div className="p-2 hover:bg-primary/10 rounded cursor-pointer transition-colors">
                        <div className="text-xs text-primary font-semibold">Market Alert</div>
                        <div className="text-xs text-muted-foreground">BTC is up 5% today</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Settings */}
              <Link
                href="#"
                className="p-2 hover:bg-primary/20 rounded-lg transition-all group"
              >
                <Settings className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors group-hover:rotate-90" style={{ transitionDuration: '300ms' }} />
              </Link>

              {/* User Menu */}
              <div className="flex items-center gap-2 pl-4 border-l border-border hover:bg-primary/5 rounded-lg px-2 py-1 transition-colors cursor-pointer group">
                <div className="w-8 h-8 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white text-xs font-bold group-hover:shadow-lg transition-all">
                  NS
                </div>
                <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>

              {/* Logout */}
              <Link
                href="/auth/signin"
                className="p-2 hover:bg-destructive/20 rounded-lg transition-all group"
              >
                <LogOut className="w-5 h-5 text-muted-foreground group-hover:text-destructive transition-colors" />
              </Link>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 hover:bg-primary/20 rounded-lg transition-all"
              >
                {mobileMenuOpen ? (
                  <X className="w-5 h-5 text-primary" />
                ) : (
                  <Menu className="w-5 h-5 text-muted-foreground" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {mobileMenuOpen && (
            <nav className="md:hidden pb-4 border-t border-border">
              <div className="flex flex-col gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="px-4 py-2 text-sm hover:bg-primary/20 rounded-lg transition-colors text-muted-foreground hover:text-primary font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            </nav>
          )}
        </div>
      </header>
    </>
  );
}
