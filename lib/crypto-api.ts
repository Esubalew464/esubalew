// CoinGecko free API for crypto prices
export interface CryptoPrice {
  symbol: string;
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

const COINGECKO_API = 'https://api.coingecko.com/api/v3';

const cryptoIds: Record<string, string> = {
  BTC: 'bitcoin',
  ETH: 'ethereum',
  USDC: 'usd-coin',
  XRP: 'ripple',
  SOL: 'solana',
  BNB: 'binancecoin',
  ZEC: 'zcash',
  NEAR: 'near',
  PAXG: 'paxg',
  YFI: 'yearn-finance',
  ADA: 'cardano',
  DOGE: 'dogecoin',
  LINK: 'chainlink',
  AVAX: 'avalanche-2',
};

export async function getCryptoPrices(symbols: string[]): Promise<CryptoPrice[]> {
  try {
    const ids = symbols
      .map((s) => cryptoIds[s])
      .filter(Boolean)
      .join(',');

    if (!ids) return [];

    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=${ids}&vs_currencies=usd&include_market_cap=true&include_24hr_vol=true&include_24hr_change=true&include_high_low_24h=true`
    );

    if (!response.ok) throw new Error('Failed to fetch prices');

    const data = await response.json();
    const result: CryptoPrice[] = [];

    Object.entries(data).forEach(([coinId, coinData]: [string, any]) => {
      const symbol = Object.entries(cryptoIds).find(
        ([_, id]) => id === coinId
      )?.[0];

      if (symbol) {
        result.push({
          symbol,
          price: coinData.usd || 0,
          change24h: coinData.usd_24h_change || 0,
          high24h: coinData.usd_24h_high || 0,
          low24h: coinData.usd_24h_low || 0,
          volume24h: coinData.usd_24h_vol || 0,
        });
      }
    });

    return result;
  } catch (error) {
    console.error('Error fetching crypto prices:', error);
    return [];
  }
}

export async function getSingleCryptoPrice(symbol: string): Promise<CryptoPrice | null> {
  const prices = await getCryptoPrices([symbol]);
  return prices[0] || null;
}

export async function getGoldPrice(): Promise<number> {
  try {
    // Primary: goldprice.org — real spot gold price in USD per troy oz
    const res = await fetch('https://data-asg.goldprice.org/GetData/USD-XAU/1', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error('goldprice.org unavailable')
    const text = await res.text()
    const parts = text.replace(/"/g, '').split(',')
    const price = parseFloat(parts[1])
    if (price && !isNaN(price)) return price
    throw new Error('Invalid price data')
  } catch {
    // Fallback: metals.live spot price
    try {
      const res = await fetch('https://api.metals.live/v1/spot', { cache: 'no-store' })
      if (!res.ok) throw new Error('metals.live unavailable')
      const data = await res.json()
      const d = Array.isArray(data) ? data[0] : data
      if (d?.gold) return parseFloat(d.gold)
      throw new Error('No gold data')
    } catch {
      // Last fallback: Binance PAXG
      try {
        const r = await fetch('https://api.binance.com/api/v3/ticker/price?symbol=PAXGUSDT', { cache: 'no-store' })
        if (!r.ok) throw new Error('Binance unavailable')
        const d = await r.json()
        return parseFloat(d.price) || 3300.00
      } catch {
        return 3300.00
      }
    }
  }
}

export async function getGoldPriceData(): Promise<CryptoPrice> {
  try {
    // Primary: goldprice.org — real spot gold in USD per troy oz
    const res = await fetch('https://data-asg.goldprice.org/GetData/USD-XAU/1', {
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    if (!res.ok) throw new Error('goldprice.org unavailable')
    const text = await res.text()
    const parts = text.replace(/"/g, '').split(',')
    const price = parseFloat(parts[1])
    const change = parseFloat(parts[2]) || 0
    if (!price || isNaN(price)) throw new Error('Invalid data')
    return {
      symbol:    'GOLD',
      price,
      change24h: change,
      high24h:   price * 1.003,
      low24h:    price * 0.997,
      volume24h: 0,
    }
  } catch {
    // Fallback: metals.live
    try {
      const res = await fetch('https://api.metals.live/v1/spot', { cache: 'no-store' })
      if (!res.ok) throw new Error('metals.live unavailable')
      const data = await res.json()
      const d = Array.isArray(data) ? data[0] : data
      if (d?.gold) {
        const price = parseFloat(d.gold)
        return { symbol: 'GOLD', price, change24h: 0, high24h: price * 1.003, low24h: price * 0.997, volume24h: 0 }
      }
      throw new Error('No gold data')
    } catch {
      // Last fallback: Binance PAXG 24hr ticker
      try {
        const res = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=PAXGUSDT', { cache: 'no-store' })
        if (!res.ok) throw new Error('Binance unavailable')
        const d = await res.json()
        return {
          symbol:    'GOLD',
          price:     parseFloat(d.lastPrice),
          change24h: parseFloat(d.priceChangePercent),
          high24h:   parseFloat(d.highPrice),
          low24h:    parseFloat(d.lowPrice),
          volume24h: parseFloat(d.quoteVolume),
        }
      } catch {
        return { symbol: 'GOLD', price: 3300.00, change24h: 0, high24h: 3310.00, low24h: 3290.00, volume24h: 0 }
      }
    }
  }
}
