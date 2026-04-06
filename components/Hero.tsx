'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Shield, Zap, Users } from 'lucide-react';

export default function Hero() {
  const router = useRouter();

  const handleTryDemo = () => {
    const auth = localStorage.getItem('bittrading_auth');
    if (!auth) {
      router.push('/auth/signin');
    } else {
      router.push('/dashboard/home');
    }
  };

  return (
    <section className="relative min-h-screen bg-gradient-to-b from-background via-card to-background overflow-hidden pt-20 px-4">
      {/* Decorative Elements */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 right-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-40 left-20 w-40 h-40 bg-secondary/5 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Trust Badge */}
        <div className="flex justify-center mb-8">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-full text-sm">
            <Shield size={16} className="text-primary" />
            <span>Trusted by 2M+ Traders Worldwide</span>
          </div>
        </div>

        {/* Main Headline */}
        <div className="space-y-4 mb-8">
          <h1 className="text-5xl md:text-7xl font-bold text-center leading-tight">
            <span className="text-secondary">Trade</span>
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Smarter,
            </span>
            <br />
            <span className="text-white">Not Harder</span>
          </h1>

          {/* Underline Gradient */}
          <div className="flex justify-center">
            <div className="h-1 w-48 bg-gradient-to-r from-primary to-secondary rounded-full"></div>
          </div>
        </div>

        {/* Description */}
        <p className="text-center text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
          Professional trading platform for cryptocurrencies, forex, and commodities with{' '}
          <span className="text-primary">institutional-grade tools</span> and{' '}
          <span className="text-accent">lightning-fast execution</span>.
        </p>

        {/* Feature Badges */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/50 border border-border rounded-lg text-sm">
            <Shield size={16} className="text-accent" />
            <span>Low minimum deposit</span>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/50 border border-border rounded-lg text-sm">
            <Zap size={16} className="text-accent" />
            <span>Instant execution</span>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/50 border border-border rounded-lg text-sm">
            <Users size={16} className="text-accent" />
            <span>24/7 support</span>
          </div>
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-card/50 border border-border rounded-lg text-sm">
            <Shield size={16} className="text-accent" />
            <span>Bank-level security</span>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row justify-center gap-4 mb-16">
          <Link
            href="/auth/signup"
            className="px-8 py-4 bg-gradient-to-r from-secondary to-primary text-white rounded-full font-semibold hover:opacity-90 transition text-center"
          >
            Get Started Free →
          </Link>
          <button 
            onClick={handleTryDemo}
            className="px-8 py-4 border-2 border-primary text-primary rounded-full font-semibold hover:bg-primary hover:text-white transition cursor-pointer"
          >
            Try Demo Account
          </button>
        </div>

        {/* Stats Grid */}
        <div className="grid md:grid-cols-3 gap-4 mb-12">
          <div className="bg-card border border-border rounded-lg p-6 text-center hover:border-primary transition">
            <div className="text-3xl font-bold text-accent mb-2">2M+</div>
            <div className="text-muted-foreground">Active Traders</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-6 text-center hover:border-primary transition">
            <div className="text-3xl font-bold text-secondary mb-2">$50B+</div>
            <div className="text-muted-foreground">Trading Volume</div>
          </div>
          <div className="bg-card border border-border rounded-lg p-6 text-center hover:border-primary transition">
            <div className="text-3xl font-bold text-accent mb-2">99.9%</div>
            <div className="text-muted-foreground">Uptime</div>
          </div>
        </div>

        {/* Right Visual */}
        <div className="relative h-64 md:h-96 flex items-center justify-center">
          {/* Bitcoin Circle */}
          <div className="relative w-48 h-48 md:w-64 md:h-64">
            {/* Outer Ring */}
            <div className="absolute inset-0 border-2 border-primary/30 rounded-full"></div>

            {/* Inner Circle with BTC */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 md:w-40 md:h-40 bg-yellow-400 rounded-full flex items-center justify-center shadow-2xl">
                <span className="text-4xl md:text-5xl font-bold text-gray-900">₿</span>
              </div>
            </div>

            {/* Decorative Dots */}
            {[...Array(8)].map((_, i) => {
              const angle = (i / 8) * Math.PI * 2;
              const x = Math.cos(angle) * 100;
              const y = Math.sin(angle) * 100;
              return (
                <div
                  key={i}
                  className="absolute w-2 h-2 bg-secondary rounded-full"
                  style={{
                    left: `calc(50% + ${x}px)`,
                    top: `calc(50% + ${y}px)`,
                  }}
                ></div>
              );
            })}
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="text-center mt-12 text-muted-foreground text-sm">
          Scroll to explore
        </div>
      </div>
    </section>
  );
}
