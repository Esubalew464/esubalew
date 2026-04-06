import { NextResponse } from 'next/server'

// ─── Types ───────────────────────────────────────────────────────────────────
interface CommodityEntry {
  price:     number
  change24h: number
  high24h:   number
  low24h:    number
  source:    string
}

interface CommodityData {
  [key: string]: CommodityEntry
}

// ─── Realistic fallbacks (updated March 2026) ────────────────────────────────
const FALLBACK: CommodityData = {
  GOLD:      { price: 3300.00, change24h:  0.45, high24h: 3310.00, low24h: 3290.00, source: 'fallback' },
  SILVER:    { price:   33.80, change24h:  0.30, high24h:   34.10, low24h:   33.50, source: 'fallback' },
  PLATINUM:  { price: 1000.00, change24h: -0.20, high24h: 1010.00, low24h:  990.00, source: 'fallback' },
  PALLADIUM: { price:  980.00, change24h:  0.60, high24h:  990.00, low24h:  970.00, source: 'fallback' },
  CRUDE:     { price:   72.00, change24h:  0.35, high24h:   72.80, low24h:   71.20, source: 'fallback' },
}

const TIMEOUT = 5_000

function abortAfter(ms: number) {
  const c = new AbortController()
  const t = setTimeout(() => c.abort(), ms)
  return { signal: c.signal, clear: () => clearTimeout(t) }
}

// ─── Source 1: metals.dev — real spot gold price (troy oz in USD) ─────────────
async function fetchGoldFromMetalsDev(): Promise<Pick<CommodityEntry, 'price' | 'change24h' | 'high24h' | 'low24h'> | null> {
  const { signal, clear } = abortAfter(TIMEOUT)
  try {
    // goldapi.io free tier – no key needed for basic spot
    const res = await fetch('https://data-asg.goldprice.org/GetData/USD-XAU/1', {
      signal,
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    clear()
    if (!res.ok) return null
    const text = await res.text()
    // Response format: "1,3321.45,0.45" (items,price,change%)
    const parts = text.replace(/"/g, '').split(',')
    const price = parseFloat(parts[1])
    const change = parseFloat(parts[2]) || 0
    if (!price || isNaN(price)) return null
    return {
      price,
      change24h: change,
      high24h:   price * 1.003,
      low24h:    price * 0.997,
    }
  } catch {
    clear()
    return null
  }
}

// ─── Source 2: Binance — PAXG/USDT as secondary fallback ─────────────────────
async function fetchGoldFromBinance(): Promise<Pick<CommodityEntry, 'price' | 'change24h' | 'high24h' | 'low24h'> | null> {
  const { signal, clear } = abortAfter(TIMEOUT)
  try {
    const res = await fetch('https://api.binance.com/api/v3/ticker/24hr?symbol=PAXGUSDT', {
      signal,
      cache: 'no-store',
    })
    clear()
    if (!res.ok) return null
    const d = await res.json()
    return {
      price:     parseFloat(d.lastPrice),
      change24h: parseFloat(d.priceChangePercent),
      high24h:   parseFloat(d.highPrice),
      low24h:    parseFloat(d.lowPrice),
    }
  } catch {
    clear()
    return null
  }
}

// ─── Source 2: metals.live — free, no API key, gold + silver + more ──────────
async function fetchFromMetalsLive(): Promise<Partial<CommodityData> | null> {
  const { signal, clear } = abortAfter(TIMEOUT)
  try {
    // metals.live provides spot prices with no auth
    const res = await fetch('https://api.metals.live/v1/spot', {
      signal,
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    })
    clear()
    if (!res.ok) return null
    const data = await res.json()

    // metals.live returns an array: [{ gold: 3030.12, silver: 33.82, ... }]
    const d = Array.isArray(data) ? data[0] : data
    if (!d) return null

    const result: Partial<CommodityData> = {}

    if (d.gold)      result.GOLD      = { price: parseFloat(d.gold),      change24h: 0, high24h: parseFloat(d.gold)      * 1.003, low24h: parseFloat(d.gold)      * 0.997, source: 'metals.live' }
    if (d.silver)    result.SILVER    = { price: parseFloat(d.silver),    change24h: 0, high24h: parseFloat(d.silver)    * 1.003, low24h: parseFloat(d.silver)    * 0.997, source: 'metals.live' }
    if (d.platinum)  result.PLATINUM  = { price: parseFloat(d.platinum),  change24h: 0, high24h: parseFloat(d.platinum)  * 1.003, low24h: parseFloat(d.platinum)  * 0.997, source: 'metals.live' }
    if (d.palladium) result.PALLADIUM = { price: parseFloat(d.palladium), change24h: 0, high24h: parseFloat(d.palladium) * 1.003, low24h: parseFloat(d.palladium) * 0.997, source: 'metals.live' }

    return Object.keys(result).length > 0 ? result : null
  } catch {
    clear()
    return null
  }
}

// ─── Source 3: CoinGecko — PAXG (gold) + silver token as backup ──────────────
async function fetchFromCoinGecko(): Promise<Partial<CommodityData> | null> {
  const { signal, clear } = abortAfter(TIMEOUT)
  try {
    // pax-gold = 1 troy oz gold | silver = silver token on CoinGecko
    const res = await fetch(
      'https://api.coingecko.com/api/v3/simple/price?ids=pax-gold,silver&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true',
      {
        signal,
        cache: 'no-store',
        headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0' },
      }
    )
    clear()
    if (!res.ok) return null
    const data = await res.json()

    const result: Partial<CommodityData> = {}

    if (data['pax-gold']?.usd) {
      const p = data['pax-gold'].usd
      const ch = data['pax-gold'].usd_24h_change || 0
      result.GOLD = { price: p, change24h: ch, high24h: p * 1.003, low24h: p * 0.997, source: 'coingecko' }
    }
    if (data['silver']?.usd) {
      const p = data['silver'].usd
      const ch = data['silver'].usd_24h_change || 0
      result.SILVER = { price: p, change24h: ch, high24h: p * 1.003, low24h: p * 0.997, source: 'coingecko' }
    }

    return Object.keys(result).length > 0 ? result : null
  } catch {
    clear()
    return null
  }
}

// ─── In-process cache ────────────────────────────────────────────────────────
let cached: CommodityData | null = null
let lastFetch = 0
const CACHE_TTL = 30_000 // 30s

async function fetchAll(): Promise<CommodityData> {
  // Run all sources in parallel for speed
  const [spotGold, binanceGold, metalsLive, coinGecko] = await Promise.all([
    fetchGoldFromMetalsDev(),
    fetchGoldFromBinance(),
    fetchFromMetalsLive(),
    fetchFromCoinGecko(),
  ])

  // Build result with priority: goldprice.org > metals.live > Binance PAXG > CoinGecko > fallback
  const result: CommodityData = { ...FALLBACK }

  // Apply metals.live data first (covers silver, platinum, palladium)
  if (metalsLive) {
    Object.assign(result, metalsLive)
  }

  // Apply CoinGecko for any missing metals
  if (coinGecko) {
    for (const [k, v] of Object.entries(coinGecko)) {
      if (!metalsLive?.[k]) result[k] = v
    }
  }

  // Gold priority: real spot price (goldprice.org) > metals.live > Binance PAXG > CoinGecko
  if (spotGold) {
    result.GOLD = { ...spotGold, source: 'goldprice.org' }
  } else if (metalsLive?.GOLD) {
    result.GOLD = metalsLive.GOLD
  } else if (binanceGold) {
    result.GOLD = { ...binanceGold, source: 'binance-paxg' }
  } else if (coinGecko?.GOLD) {
    result.GOLD = coinGecko.GOLD
  }

  // Silver: metals.live > CoinGecko > fallback
  if (!metalsLive?.SILVER && coinGecko?.SILVER) {
    result.SILVER = coinGecko.SILVER
  }

  return result
}

// ─── Route handler ────────────────────────────────────────────────────────────
export async function GET() {
  const now = Date.now()
  const isFresh = cached !== null && now - lastFetch < CACHE_TTL

  if (!isFresh) {
    if (!cached) {
      // First request — wait for live data
      cached = await fetchAll()
      lastFetch = Date.now()
    } else {
      // Stale — serve immediately, refresh in background
      lastFetch = now
      fetchAll().then(data => { cached = data })
    }
  }

  return NextResponse.json(cached ?? FALLBACK, {
    headers: {
      'Cache-Control': 'public, max-age=30, stale-while-revalidate=60',
      'Content-Type': 'application/json',
    },
  })
}
