'use client';

import { Lock, Shield, CheckCircle } from 'lucide-react';

const securityFeatures = [
  {
    icon: Lock,
    title: 'Bank-Level Security',
    description:
      'Multi-layer encryption and cold storage for maximum protection of your assets',
    color: 'text-primary',
  },
  {
    icon: Shield,
    title: '2FA Protection',
    description:
      'Two-factor authentication and advanced security protocols keep your account safe',
    color: 'text-primary',
  },
  {
    icon: CheckCircle,
    title: 'Regulated & Compliant',
    description:
      'Fully compliant with international regulations and industry best practices',
    color: 'text-accent',
  },
];

export default function SecurityTrust() {
  return (
    <section className="py-20 px-4 bg-background">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            <span className="text-primary">Security</span> &{' '}
            <span className="text-secondary">Trust</span>
          </h2>
          <p className="text-muted-foreground text-lg">
            Your funds and data are protected with industry-leading security
          </p>
        </div>

        {/* Security Features */}
        <div className="grid md:grid-cols-3 gap-6">
          {securityFeatures.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div
                key={index}
                className="bg-card border border-border rounded-lg p-8 hover:border-primary transition"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <Icon size={32} className={feature.color} />
                </div>
                <h3 className="text-2xl font-bold mb-4">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
