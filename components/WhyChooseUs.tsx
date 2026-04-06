'use client';

import { Zap, Percent, BarChart3, Smartphone } from 'lucide-react';

const features = [
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Sub-second order execution',
    color: 'text-secondary',
  },
  {
    icon: Percent,
    title: 'Low Fees',
    description: 'Starting from 0.1% trading fees',
    color: 'text-secondary',
  },
  {
    icon: BarChart3,
    title: 'Advanced Charts',
    description: 'Professional trading tools',
    color: 'text-secondary',
  },
  {
    icon: Smartphone,
    title: 'Mobile Ready',
    description: 'Trade anywhere, anytime',
    color: 'text-secondary',
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-20 px-4 bg-card">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-primary">Why</span> Traders{' '}
            <span className="text-secondary">Choose Us</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Compare and see the difference
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-background border border-border rounded-lg p-8 hover:border-primary transition group"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-lg flex items-center justify-center mb-6 group-hover:bg-primary/20 transition">
                  <Icon size={28} className={feature.color} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
