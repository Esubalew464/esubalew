'use client';

import { useState, useEffect } from 'react';
import { Search, Calendar } from 'lucide-react';
import { fetchCryptoNews, CryptoNewsArticle } from '@/lib/news-api';

export default function NewsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [newsArticles, setNewsArticles] = useState<CryptoNewsArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const categories = ['All', 'Technology', 'Market Analysis', 'Development', 'Regulation', 'Adoption', 'DeFi'];

  useEffect(() => {
    const loadNews = async () => {
      setIsLoading(true);
      const news = await fetchCryptoNews(
        selectedCategory === 'All' ? undefined : selectedCategory,
        searchQuery || undefined
      );
      setNewsArticles(news);
      setIsLoading(false);
    };

    loadNews();
  }, [selectedCategory, searchQuery]);

  const defaultNewsArticles = [
    {
      id: 1,
      title: 'Converting a Nebra Cryptocurrency Miner To a Meshcore Repeater',
      description: 'After the swivel by Helium Inc. towards simply running distributed WiFi hotspots after for years pushing LoRaWAN nodes, many of the associated hardwar...',
      date: 'Jan 23, 2026, 12:00 AM',
      image: '📡',
      category: 'Technology',
      readTime: '5 min read',
    },
    {
      id: 2,
      title: 'Bitcoin and broader crypto markets have bottomed, Bernstein analysts say',
      description: 'Bitcoin has entered 2026 with gains following a disastrous quarter. Bernstein says the cryptocurrency has hit a bottom.',
      date: 'Jan 6, 2026, 09:23 PM',
      image: '₿',
      category: 'Market Analysis',
      readTime: '8 min read',
    },
    {
      id: 3,
      title: 'Ethereum Foundation Announces Major Protocol Upgrade',
      description: 'The Ethereum Foundation has confirmed plans for a significant protocol upgrade scheduled for Q2 2026, focusing on scalability improvements...',
      date: 'Dec 28, 2025, 03:15 PM',
      image: 'Ξ',
      category: 'Development',
      readTime: '6 min read',
    },
    {
      id: 4,
      title: 'SEC Approves New Spot Crypto ETF Applications',
      description: 'In a landmark decision, the SEC has approved three new cryptocurrency spot ETF applications, marking significant growth in institutional adoption...',
      date: 'Dec 20, 2025, 11:30 AM',
      image: '📊',
      category: 'Regulation',
      readTime: '7 min read',
    },
    {
      id: 5,
      title: 'Major Payment Processor Integrates Bitcoin Settlements',
      description: 'Global payment giant announces native Bitcoin settlement capabilities, reducing transaction times from days to minutes...',
      date: 'Dec 15, 2025, 02:45 PM',
      image: '💳',
      category: 'Adoption',
      readTime: '4 min read',
    },
    {
      id: 6,
      title: 'DeFi TVL Reaches All-Time High of $100 Billion',
      description: 'The total value locked in decentralized finance protocols has surpassed $100 billion, signaling strong investor confidence in DeFi ecosystem...',
      date: 'Dec 10, 2025, 08:20 AM',
      image: '💰',
      category: 'DeFi',
      readTime: '5 min read',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-white">Crypto News</h1>
        <p className="text-muted-foreground">Stay updated with the latest cryptocurrency news and insights</p>
      </div>

      {/* Search and Filter */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Search news articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all duration-300 placeholder-muted-foreground text-foreground font-semibold"
          />
        </div>

        <div className="flex gap-2 flex-wrap overflow-x-auto pb-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-lg border transition-all duration-300 font-semibold text-sm whitespace-nowrap hover:font-bold hover:shadow-md ${
                selectedCategory === cat
                  ? 'bg-primary text-white border-primary shadow-lg shadow-primary/50'
                  : 'border-border hover:border-primary/50 text-muted-foreground hover:text-primary'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* News Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block animate-spin mb-4">
                <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full"></div>
              </div>
              <p className="text-muted-foreground">Loading news...</p>
            </div>
          </div>
        ) : newsArticles.length === 0 ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <p className="text-muted-foreground">No articles found. Try a different search or category.</p>
          </div>
        ) : (
          newsArticles.map((article) => (
            <div
              key={article.id}
              className="bg-card border border-border rounded-xl overflow-hidden hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all duration-300 group cursor-pointer transform hover:scale-105 hover:-translate-y-1"
            >
              {/* Image */}
              <div className="h-40 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-b border-border flex items-center justify-center group-hover:from-primary/20 group-hover:via-secondary/20 group-hover:to-accent/20 transition-all duration-300">
                <div className="text-6xl">{article.image}</div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-3">
                  <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full group-hover:bg-primary/30 transition-all">
                    {article.category}
                  </span>
                  <span className="text-xs text-muted-foreground group-hover:text-accent transition-colors font-semibold">
                    {article.readTime}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-foreground mb-3 group-hover:text-primary group-hover:font-bold transition-all line-clamp-2">
                  {article.title}
                </h3>

                <p className="text-sm text-muted-foreground mb-4 line-clamp-2 group-hover:text-foreground transition-colors">
                  {article.description}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-border/30">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground group-hover:text-accent transition-colors">
                    <Calendar size={14} />
                    {article.date}
                  </div>
                  <button className="text-primary font-semibold group-hover:text-secondary group-hover:font-bold transition-all group-hover:translate-x-1">
                    Read More →
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Load More */}
      <div className="flex justify-center">
        <button className="px-8 py-3 bg-gradient-to-r from-primary to-secondary text-white rounded-lg font-bold hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 transform hover:scale-105">
          Load More Articles
        </button>
      </div>
    </div>
  );
}
