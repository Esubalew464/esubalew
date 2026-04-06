'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export interface Kline {
  time: number;       // Open time (ms)
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

// Map our symbols to Binance symbols
const BINANCE_SYMBOLS: Record<string, string> = {
  BTC: 'BTCUSDT',
  ETH: 'ETHUSDT',
  SOL: 'SOLUSDT',
  BNB: 'BNBUSDT',
  XRP: 'XRPUSDT',
  DOGE: 'DOGEUSDT',
  ADA: 'ADAUSDT',
  AVAX: 'AVAXUSDT',
  DOT: 'DOTUSDT',
  LINK: 'LINKUSDT',
  NEAR: 'NEARUSDT',
  USDC: 'USDCUSDT',
};

// Symbols that are not on Binance (use simulated data)
const NON_BINANCE_SYMBOLS = ['GOLD', 'SILVER', 'PLATINUM', 'PALLADIUM', 'COPPER', 'CRUDE'];
const FOREX_SYMBOLS = ['EUR/USD', 'GBP/USD', 'USD/JPY', 'AUD/USD', 'USD/CAD', 'CHF/USD'];

interface UseBinanceKlinesOptions {
  symbol: string;
  interval?: '1m' | '5m' | '15m' | '1h';
  limit?: number;
}

export function useBinanceKlines({ 
  symbol, 
  interval = '1m', 
  limit = 60 
}: UseBinanceKlinesOptions) {
  const [klines, setKlines] = useState<Kline[]>([]);
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isBinanceSymbol = BINANCE_SYMBOLS[symbol] !== undefined;
  const isForex = FOREX_SYMBOLS.includes(symbol);
  const isCommodity = NON_BINANCE_SYMBOLS.includes(symbol);

  // Generate simulated klines for non-Binance assets (Gold, Forex, etc.)
  const generateSimulatedKlines = useCallback((basePrice: number, count: number): Kline[] => {
    const now = Date.now();
    const klines: Kline[] = [];
    let price = basePrice;
    
    for (let i = count - 1; i >= 0; i--) {
      const volatility = basePrice > 1000 ? 0.001 : basePrice > 100 ? 0.002 : 0.003;
      const change = (Math.random() - 0.5) * 2 * volatility * price;
      const open = price;
      const close = price + change;
      const high = Math.max(open, close) * (1 + Math.random() * volatility);
      const low = Math.min(open, close) * (1 - Math.random() * volatility);
      
      klines.push({
        time: now - i * 60000,
        open,
        high,
        low,
        close,
        volume: Math.random() * 1000000,
      });
      
      price = close;
    }
    
    return klines;
  }, []);

  // Fetch historical klines from Binance REST API
  const fetchHistoricalKlines = useCallback(async () => {
    const binanceSymbol = BINANCE_SYMBOLS[symbol];
    if (!binanceSymbol) return null;

    try {
      const response = await fetch(
        `https://api.binance.com/api/v3/klines?symbol=${binanceSymbol}&interval=${interval}&limit=${limit}`
      );
      
      if (!response.ok) throw new Error('Failed to fetch klines');
      
      const data = await response.json();
      
      return data.map((k: any[]) => ({
        time: k[0],
        open: parseFloat(k[1]),
        high: parseFloat(k[2]),
        low: parseFloat(k[3]),
        close: parseFloat(k[4]),
        volume: parseFloat(k[5]),
      })) as Kline[];
    } catch (err) {
      console.error('Error fetching Binance klines:', err);
      return null;
    }
  }, [symbol, interval, limit]);

  // Connect to Binance WebSocket for real-time updates
  const connectWebSocket = useCallback(() => {
    const binanceSymbol = BINANCE_SYMBOLS[symbol];
    if (!binanceSymbol) return;

    const wsUrl = `wss://stream.binance.com:9443/ws/${binanceSymbol.toLowerCase()}@kline_${interval}`;
    
    if (wsRef.current) {
      wsRef.current.close();
    }

    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setError(null);
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.k) {
          const kline = data.k;
          const newKline: Kline = {
            time: kline.t,
            open: parseFloat(kline.o),
            high: parseFloat(kline.h),
            low: parseFloat(kline.l),
            close: parseFloat(kline.c),
            volume: parseFloat(kline.v),
          };

          setCurrentPrice(newKline.close);

          setKlines(prev => {
            const updated = [...prev];
            const lastIndex = updated.length - 1;
            
            if (lastIndex >= 0 && updated[lastIndex].time === newKline.time) {
              // Update current candle
              updated[lastIndex] = newKline;
            } else if (kline.x) {
              // Candle closed, add new one
              if (updated.length >= limit) {
                updated.shift();
              }
              updated.push(newKline);
            } else if (lastIndex >= 0) {
              // Update current candle in progress
              updated[lastIndex] = newKline;
            }
            
            return updated;
          });
        }
      } catch (err) {
        console.error('WebSocket message error:', err);
      }
    };

    ws.onerror = () => {
      setError('WebSocket connection error');
    };

    ws.onclose = () => {
      // Attempt to reconnect after 3 seconds
      reconnectTimeoutRef.current = setTimeout(() => {
        if (isBinanceSymbol) {
          connectWebSocket();
        }
      }, 3000);
    };
  }, [symbol, interval, limit, isBinanceSymbol]);

  // Initialize data
  useEffect(() => {
    let mounted = true;
    setIsLoading(true);
    setError(null);

    const init = async () => {
      if (isBinanceSymbol) {
        // Fetch historical data first
        const historical = await fetchHistoricalKlines();
        if (mounted && historical) {
          setKlines(historical);
          setCurrentPrice(historical[historical.length - 1]?.close || 0);
          setIsLoading(false);
        }
        // Then connect WebSocket for real-time updates
        connectWebSocket();
      } else if (isCommodity || isForex) {
        // For Gold, Forex, etc. - fetch base price from our API and simulate
        try {
          const endpoint = isCommodity ? '/api/commodities' : '/api/prices';
          const res = await fetch(endpoint);
          const data = await res.json();
          
          let basePrice = 0;
          if (isCommodity && data[symbol]) {
            basePrice = data[symbol].price;
          } else if (isForex) {
            // Static forex prices
            const forexPrices: Record<string, number> = {
              'EUR/USD': 1.0850,
              'GBP/USD': 1.2680,
              'USD/JPY': 156.45,
              'AUD/USD': 0.6420,
              'USD/CAD': 1.4120,
              'CHF/USD': 1.1250,
            };
            basePrice = forexPrices[symbol] || 1;
          }
          
          if (mounted && basePrice > 0) {
            const simulated = generateSimulatedKlines(basePrice, limit);
            setKlines(simulated);
            setCurrentPrice(simulated[simulated.length - 1]?.close || basePrice);
          }
        } catch (err) {
          console.error('Error fetching base price:', err);
        }
        setIsLoading(false);
      }
    };

    init();

    return () => {
      mounted = false;
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
    };
  }, [symbol, isBinanceSymbol, isCommodity, isForex, fetchHistoricalKlines, connectWebSocket, generateSimulatedKlines, limit]);

  // For non-Binance symbols, simulate price updates
  useEffect(() => {
    if (isBinanceSymbol || klines.length === 0) return;

    const interval = setInterval(() => {
      setKlines(prev => {
        if (prev.length === 0) return prev;
        
        const updated = [...prev];
        const last = updated[updated.length - 1];
        const volatility = last.close > 1000 ? 0.0003 : last.close > 100 ? 0.0005 : 0.001;
        const change = (Math.random() - 0.5) * 2 * volatility * last.close;
        
        const newClose = last.close + change;
        updated[updated.length - 1] = {
          ...last,
          close: newClose,
          high: Math.max(last.high, newClose),
          low: Math.min(last.low, newClose),
        };
        
        setCurrentPrice(newClose);
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isBinanceSymbol, klines.length]);

  return {
    klines,
    currentPrice,
    isLoading,
    error,
    isBinanceSymbol,
  };
}
