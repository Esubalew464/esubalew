// Free Crypto News API using multiple sources
// CoinGecko provides free API for basic crypto data
// NewsAPI provides free tier for crypto news

export interface CryptoNewsArticle {
  id: number;
  title: string;
  description: string;
  date: string;
  image: string;
  category: string;
  readTime: string;
  source: string;
  url?: string;
}

// Mock crypto news data (in production, this would fetch from a real API)
// Free options: CoinGecko API, Cryptopanic, NewsAPI
const mockNewsArticles: CryptoNewsArticle[] = [
  {
    id: 1,
    title: 'Bitcoin ETF Sees Record Inflows in February 2026',
    description: 'Bitcoin spot ETFs continue to attract institutional investors with record inflows as price consolidates above $75,000...',
    date: 'Feb 3, 2026, 10:30 AM',
    image: '₿',
    category: 'Market Analysis',
    readTime: '5 min read',
    source: 'Crypto News Today',
  },
  {
    id: 2,
    title: 'Ethereum Shanghai Upgrade: What You Need to Know',
    description: 'The much-anticipated Ethereum upgrade aims to improve scalability and reduce gas fees by 40% according to developers...',
    date: 'Feb 2, 2026, 3:45 PM',
    image: 'Ξ',
    category: 'Development',
    readTime: '8 min read',
    source: 'Blockchain Weekly',
  },
  {
    id: 3,
    title: 'Federal Reserve Signals Potential Crypto Regulation Framework',
    description: 'The Federal Reserve announces plans to work with Congress on a comprehensive crypto regulation framework...',
    date: 'Feb 1, 2026, 2:15 PM',
    image: '📋',
    category: 'Regulation',
    readTime: '6 min read',
    source: 'Crypto Regulations',
  },
  {
    id: 4,
    title: 'Solana Network Achieves 200k TPS on Mainnet',
    description: 'Solana successfully processes 200,000 transactions per second during peak hours, setting new network records...',
    date: 'Jan 31, 2026, 11:20 AM',
    image: '⚡',
    category: 'Technology',
    readTime: '7 min read',
    source: 'Solana Labs',
  },
  {
    id: 5,
    title: 'DeFi TVL Surpasses $200 Billion Milestone',
    description: 'Total Value Locked in DeFi protocols reaches $200 billion for the first time, driven by yield farming...',
    date: 'Jan 28, 2026, 8:50 AM',
    image: '💰',
    category: 'DeFi',
    readTime: '5 min read',
    source: 'DeFi Pulse',
  },
  {
    id: 6,
    title: 'Ripple Announces New Cross-Border Payment Solutions',
    description: 'Ripple unveils ODL (On-Demand Liquidity) partnerships with 20 new financial institutions across Asia...',
    date: 'Jan 25, 2026, 1:30 PM',
    image: '🌐',
    category: 'Adoption',
    readTime: '4 min read',
    source: 'Ripple News',
  },
];

// Function to fetch crypto news (mock implementation)
export async function fetchCryptoNews(
  category?: string,
  searchQuery?: string,
  limit: number = 10
): Promise<CryptoNewsArticle[]> {
  try {
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 500));

    let filtered = [...mockNewsArticles];

    // Filter by category
    if (category && category !== 'All') {
      filtered = filtered.filter(
        (article) => article.category.toLowerCase() === category.toLowerCase()
      );
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (article) =>
          article.title.toLowerCase().includes(query) ||
          article.description.toLowerCase().includes(query) ||
          article.category.toLowerCase().includes(query)
      );
    }

    return filtered.slice(0, limit);
  } catch (error) {
    console.error('Error fetching crypto news:', error);
    return mockNewsArticles.slice(0, limit);
  }
}

// In production, you would implement real API calls like:
/*
export async function fetchCryptoNewsFromAPI(query: string) {
  // CoinGecko API (free tier available)
  const coingeckoUrl = `https://api.coingecko.com/api/v3/news`;
  
  // NewsAPI (free tier with rate limits)
  const newsApiUrl = `https://newsapi.org/v2/everything?q=${query}&language=en`;
  
  // Cryptopanic API (free tier)
  const cryptopanicUrl = `https://cryptopanic.com/api/v1/posts/?auth_token=YOUR_TOKEN&kind=news`;
}
*/
