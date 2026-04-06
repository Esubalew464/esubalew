'use client';

import { useState } from 'react';
import { Search, ChevronDown, MessageCircle, Mail, Phone, Send } from 'lucide-react';

export default function HelpPage() {
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [messageText, setMessageText] = useState('');

  const faqs = [
    {
      id: 1,
      question: 'How do I get started with trading?',
      answer: 'To get started, complete the sign-up process, verify your email, fund your account, and then navigate to the Trading section to execute your first trade.',
    },
    {
      id: 2,
      question: 'What are the minimum deposit amounts?',
      answer: 'The minimum deposit is $10 USD for most payment methods. Bank transfers may have higher minimums. Check the Deposit section for specific details.',
    },
    {
      id: 3,
      question: 'How long do withdrawals take?',
      answer: 'Withdrawals are typically processed within 24-48 hours. Bank transfers may take 3-5 business days depending on your bank.',
    },
    {
      id: 4,
      question: 'Is my account secure?',
      answer: 'Yes, we use 256-bit SSL encryption, two-factor authentication, and cold storage for the majority of cryptocurrencies held.',
    },
    {
      id: 5,
      question: 'What are trading fees?',
      answer: 'Trading fees range from 0.05% to 0.25% depending on your account tier and trading volume. Premium members get better rates.',
    },
    {
      id: 6,
      question: 'Can I set up automatic trading?',
      answer: 'Yes, you can create trading bots and set automated orders through our API or the advanced trading tools available in the Pro account.',
    },
  ];

  const articles = [
    {
      id: 1,
      title: 'Getting Started with Crypto Trading',
      category: 'Beginner',
      icon: '📚',
      readTime: '5 min',
    },
    {
      id: 2,
      title: 'Understanding Market Orders vs Limit Orders',
      category: 'Trading',
      icon: '📊',
      readTime: '3 min',
    },
    {
      id: 3,
      title: 'Security Best Practices',
      category: 'Security',
      icon: '🔐',
      readTime: '7 min',
    },
    {
      id: 4,
      title: 'Using Technical Analysis',
      category: 'Advanced',
      icon: '📈',
      readTime: '8 min',
    },
    {
      id: 5,
      title: 'Portfolio Management Tips',
      category: 'Strategy',
      icon: '💡',
      readTime: '6 min',
    },
    {
      id: 6,
      title: 'API Documentation',
      category: 'Developer',
      icon: '👨‍💻',
      readTime: '10 min',
    },
  ];

  const contactMethods = [
    { icon: Mail, title: 'Email Support', desc: 'support@example.com', color: 'from-blue-500 to-cyan-500' },
    { icon: Phone, title: 'Phone Support', desc: '+1 (555) 123-4567', color: 'from-green-500 to-emerald-500' },
    { icon: MessageCircle, title: 'Live Chat', desc: 'Available 24/7', color: 'from-purple-500 to-pink-500' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-white">Help & Support</h1>
        <p className="text-muted-foreground">Get answers and support for your questions</p>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={24} />
        <input
          type="text"
          placeholder="Search help articles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-12 pr-6 py-4 bg-card border border-border rounded-xl hover:border-primary/50 focus:border-primary focus:outline-none transition-all duration-300 placeholder-muted-foreground text-foreground font-semibold text-lg"
        />
      </div>

      {/* Contact Methods */}
      <div className="grid md:grid-cols-3 gap-6 mb-8">
        {contactMethods.map((method) => {
          const Icon = method.icon;
          return (
            <button
              key={method.title}
              className={`bg-gradient-to-br ${method.color} opacity-20 border border-transparent rounded-xl p-6 hover:opacity-30 hover:border-white/50 hover:shadow-lg transition-all duration-300 group text-left`}
            >
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-12 h-12 bg-gradient-to-br ${method.color} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="text-white" size={24} />
                </div>
                <h3 className="text-lg font-bold text-foreground group-hover:text-white transition-colors">
                  {method.title}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground group-hover:text-foreground transition-colors font-semibold">
                {method.desc}
              </p>
            </button>
          );
        })}
      </div>

      {/* Quick Links */}
      <div className="bg-card border border-border rounded-xl p-6 mb-8">
        <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
          Quick Links
        </h3>
        <div className="grid md:grid-cols-4 gap-3">
          {[
            { text: 'Account Settings', href: '/dashboard/settings' },
            { text: 'Trading Guide', href: '#' },
            { text: 'Security Help', href: '#' },
            { text: 'API Documentation', href: '#' },
          ].map((link) => (
            <button
              key={link.text}
              className="px-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 hover:text-primary hover:font-bold hover:shadow-md transition-all group text-muted-foreground font-semibold text-sm"
            >
              {link.text} →
            </button>
          ))}
        </div>
      </div>

      {/* Knowledge Base */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
          📚 Knowledge Base
        </h3>
        <div className="grid md:grid-cols-3 gap-4">
          {articles.map((article) => (
            <button
              key={article.id}
              className="bg-card border border-border rounded-xl p-6 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group text-left transform hover:scale-105 hover:-translate-y-1"
            >
              <div className="flex items-start justify-between mb-3">
                <span className="text-3xl">{article.icon}</span>
                <span className="px-2 py-1 bg-primary/20 text-primary text-xs font-bold rounded-full text-nowrap ml-2">
                  {article.category}
                </span>
              </div>
              <h4 className="font-bold text-foreground mb-2 group-hover:text-primary group-hover:font-bold transition-all line-clamp-2">
                {article.title}
              </h4>
              <p className="text-xs text-muted-foreground group-hover:text-accent transition-colors font-semibold">
                {article.readTime} read
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* FAQ Section */}
      <div className="mb-8">
        <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
          ❓ Frequently Asked Questions
        </h3>
        <div className="space-y-3">
          {faqs.map((faq) => (
            <div
              key={faq.id}
              className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 hover:shadow-lg transition-all duration-300"
            >
              <button
                onClick={() => setExpandedFAQ(expandedFAQ === faq.id ? null : faq.id)}
                className="w-full px-6 py-4 flex items-center justify-between hover:bg-primary/5 transition-all group"
              >
                <span className="text-left font-semibold text-foreground group-hover:text-primary group-hover:font-bold transition-all">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`text-muted-foreground group-hover:text-primary group-hover:scale-110 transition-all ${
                    expandedFAQ === faq.id ? 'rotate-180' : ''
                  }`}
                  size={20}
                />
              </button>
              {expandedFAQ === faq.id && (
                <div className="px-6 py-4 border-t border-border/30 bg-card/50 text-muted-foreground">
                  {faq.answer}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Contact Form */}
      <div className="bg-card border border-border rounded-xl p-8 hover:shadow-lg transition-all duration-300">
        <h3 className="text-2xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
          Didn't find what you need?
        </h3>
        <p className="text-muted-foreground mb-6">
          Send us a message and our support team will get back to you as soon as possible.
        </p>

        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-semibold text-foreground mb-2 block">Name</label>
              <input
                type="text"
                placeholder="Your name"
                className="w-full px-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all text-foreground placeholder-muted-foreground font-semibold"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-foreground mb-2 block">Email</label>
              <input
                type="email"
                placeholder="your@email.com"
                className="w-full px-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all text-foreground placeholder-muted-foreground font-semibold"
              />
            </div>
          </div>

          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Subject</label>
            <input
              type="text"
              placeholder="What can we help with?"
              className="w-full px-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all text-foreground placeholder-muted-foreground font-semibold"
            />
          </div>

          <div>
            <label className="text-sm font-semibold text-foreground mb-2 block">Message</label>
            <textarea
              placeholder="Describe your issue..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              rows={6}
              className="w-full px-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all text-foreground placeholder-muted-foreground font-semibold resize-none"
            />
          </div>

          <button className="w-full px-6 py-4 bg-primary text-white rounded-lg font-bold hover:bg-primary/80 hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2">
            <Send size={20} /> Send Message
          </button>
        </div>
      </div>

      {/* Status Page */}
      <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
        <h3 className="text-lg font-bold mb-4 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
          🟢 System Status
        </h3>
        <div className="space-y-3">
          {[
            { service: 'API Services', status: 'operational' },
            { service: 'Trading Platform', status: 'operational' },
            { service: 'Withdrawals', status: 'operational' },
            { service: 'Web Application', status: 'operational' },
          ].map((item, i) => (
            <div
              key={i}
              className="flex items-center justify-between p-3 bg-card/50 border border-border/30 rounded-lg hover:border-primary/50 hover:bg-primary/5 transition-all group"
            >
              <span className="text-foreground group-hover:text-primary font-semibold transition-colors">
                {item.service}
              </span>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-sm font-semibold text-green-400 group-hover:text-green-300 transition-colors">
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
