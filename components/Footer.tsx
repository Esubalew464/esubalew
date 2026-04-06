'use client';

import React from "react"

import { Mail, Facebook, Twitter, Linkedin, Github } from 'lucide-react';
import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Newsletter signup:', email);
    setEmail('');
  };

  return (
    <footer className="bg-background border-t border-border">
      {/* Main Footer */}
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-2 font-bold text-xl mb-4">
              <div className="text-secondary">▶</div>
              <span>
                BIT <span className="text-secondary">TRADING</span>
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Professional trading platform for cryptocurrencies, forex, and
              commodities. Trade smarter with advanced tools and lightning-fast
              execution.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-bold text-primary mb-6">Quick Links</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>→</span> Trade
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>→</span> Market
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>→</span> News
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>🎧</span> Help Center
                </a>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-bold text-primary mb-6">Services</h4>
            <ul className="space-y-3 text-sm">
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>📁</span> Deposit
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>↓</span> Withdraw
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>🛡️</span> Identity Verification
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition flex items-center gap-2">
                  <span>↩️</span> Trade History
                </a>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="font-bold text-primary mb-6">Stay Updated</h4>
            <p className="text-muted-foreground text-sm mb-4">
              Get the latest trading insights and market updates delivered to
              your inbox.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="flex">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-card border border-border rounded-l-lg text-sm outline-none focus:border-primary transition"
                required
              />
              <button
                type="submit"
                className="px-4 py-3 bg-gradient-to-r from-secondary to-primary text-white rounded-r-lg font-semibold hover:opacity-90 transition"
              >
                <Mail size={18} />
              </button>
            </form>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-border my-8"></div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-sm text-muted-foreground">
            © 2018-2026{' '}
            <a href="#" className="text-secondary hover:underline">
              Bit trading
            </a>
            . All rights reserved.
          </div>

          <div className="flex gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-primary transition">
              Terms of Service
            </a>
            <span>•</span>
            <a href="#" className="hover:text-primary transition">
              Privacy Policy
            </a>
            <span>•</span>
            <a href="#" className="hover:text-primary transition">
              Support
            </a>
          </div>

          {/* Social Icons */}
          <div className="flex gap-4">
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-card border border-border hover:bg-primary hover:border-primary transition flex items-center justify-center"
            >
              <Facebook size={16} />
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-card border border-border hover:bg-primary hover:border-primary transition flex items-center justify-center"
            >
              <Twitter size={16} />
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-card border border-border hover:bg-primary hover:border-primary transition flex items-center justify-center"
            >
              <Linkedin size={16} />
            </a>
            <a
              href="#"
              className="w-8 h-8 rounded-full bg-card border border-border hover:bg-primary hover:border-primary transition flex items-center justify-center"
            >
              <Github size={16} />
            </a>
          </div>
        </div>
      </div>

      {/* Help Button */}
      <div className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-gradient-to-r from-primary to-secondary text-white flex items-center justify-center shadow-lg hover:scale-110 transition cursor-pointer">
        💬
      </div>
    </footer>
  );
}
