import { NextResponse } from 'next/server';

const COINGECKO_API = 'https://api.coingecko.com/api/v3';
const BINANCE_API   = 'https://api.binance.com/api/v3';

const cryptoIds: Record<string, string> = {
  BTC:   'bitcoin',
  ETH:   'ethereum',
  USDC:  'usd-coin',
  XRP:   'ripple',
  SOL:   'solana',
  BNB:   'binancecoin',
  ZEC:   'zcash',
  DOGE:  'dogecoin',
  ADA:   'cardano',
  AVAX:  'avalanche-2',
  NEAR:  'near',
  PAXG:  'pax-gold',
  DOT:   'polkadot',
  MATIC: 'matic-network',
  LINK:  'chainlink',
};

// Binance USDT pairs (free, no API key required, very reliable)
const binanceSymbols: Record<string, string> = {
  BTC:  'BTCUSDT',  ETH:  'ETHUSDT',  XRP:  'XRPUSDT',  SOL:  'SOLUSDT',
  BNB:  'BNBUSDT',  DOGE: 'DOGEUSDT', ADA:  'ADAUSDT',  AVAX: 'AVAXUSDT',
  NEAR: 'NEARUSDT', DOT:  'DOTUSDT',  LINK: 'LINKUSDT',  ZEC:  'ZECUSDT',
};

interface PriceEntry {
  symbol:    string;
  price:     number;
  change24h: number;
  high24h:   number;
  low24h:    number;
  volume24h: number;
  marketCap: number;
}

// In-process cache (survives across warm invocations on the same instance)
let cachedPrices: PriceEntry[] = [];
let lastFetch = 0;
const CACHE_DURATION = 30_000; // 30s
const FETCH_TIMEOUT  =  5_000; //  5s

// ── Binance 24hr ticker ──────────────────────────────────────────────────────
async function fetchFromBinance(): Promise<PriceEntry[] | null> {
  try {
    const symbols = Object.values(binanceSymbols);
    const qs = encodeURIComponent(JSON.stringify(symbols));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    const res = await fetch(`${BINANCE_API}/ticker/24hr?symbols=${qs}`, {
      signal: controller.signal,
      cache: 'no-store',
    });
    clearTimeout(timer);
    if (!res.ok) return null;

    const data: any[] = await res.json();
    const bySymbol: Record<string, any> = {};
    data.forEach(d => { bySymbol[d.symbol] = d; });

    const result: PriceEntry[] = [];
    for (const [symbol, binSym] of Object.entries(binanceSymbols)) {
      const d = bySymbol[binSym];
      if (!d) continue;
      result.push({
        symbol,
        price:     parseFloat(d.lastPrice),
        change24h: parseFloat(d.priceChangePercent),
        high24h:   parseFloat(d.highPrice),
        low24h:    parseFloat(d.lowPrice),
        volume24h: parseFloat(d.quoteVolume),
        marketCap: 0,
      });
    }

    // Carry over symbols not on Binance (USDC, PAXG, MATIC) from last cache
    ['USDC', 'PAXG', 'MATIC'].forEach(sym => {
      const cached = cachedPrices.find(p => p.symbol === sym);
      if (cached) result.push(cached);
    });

    return result.length >= 5 ? result : null;
  } catch {
    return null;
  }
}

// ── CoinGecko simple/price fallback ─────────────────────────────────────────
async function fetchFromCoinGecko(): Promise<PriceEntry[] | null> {
  try {
    const ids = Object.values(cryptoIds).join(',');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT);

    const res = await fetch(
      `${COINGECKO_API}/simple/price?ids=${ids}&vs_currencies=usd` +
      `&include_24hr_vol=true&include_24hr_change=true&include_market_cap=true`,
      {
        signal: controller.signal,
        headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
        cache: 'no-store',
      }
    );
    clearTimeout(timer);
    if (!res.ok) return null;

    const data = await res.json();
    const priceArray: PriceEntry[] = [];

    for (const [symbol, coinId] of Object.entries(cryptoIds)) {
      const c = data[coinId];
      if (!c) continue;
      const price     = c.usd            || 0;
      const change    = c.usd_24h_change  || 0;
      const changeAbs = Math.abs((change / 100) * price);
      priceArray.push({
        symbol,
        price,
        change24h: change,
        high24h:   price + changeAbs * 0.6,
        low24h:    Math.max(price - changeAbs * 0.6, price * 0.98, 0),
        volume24h: c.usd_24h_vol    || 0,
        marketCap: c.usd_market_cap || 0,
      });
    }

    return priceArray.length > 0 ? priceArray : null;
  } catch {
    return null;
  }
}

async function refreshPrices(): Promise<void> {
  const prices = (await fetchFromBinance()) ?? (await fetchFromCoinGecko());
  if (prices && prices.length > 0) {
    cachedPrices = prices;
    lastFetch    = Date.now();
  }
}

export async function GET() {
  const now = Date.now();
  const isFresh = cachedPrices.length > 0 && now - lastFetch < CACHE_DURATION;

  if (!isFresh) {
    if (cachedPrices.length === 0) {
      // First ever request — wait for real data before responding
      await refreshPrices();
    } else {
      // Stale cache — serve immediately and refresh in background
      lastFetch = now; // optimistic lock
      refreshPrices();
    }
  }

  return NextResponse.json(cachedPrices, {
    headers: {
      'Cache-Control': isFresh
        ? 'public, max-age=30, stale-while-revalidate=60'
        : 'public, max-age=5,  stale-while-revalidate=30',
      'Content-Type': 'application/json',
    },
  });
}
