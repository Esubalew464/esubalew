'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

export interface CryptoPriceData {
  price: number;
  change24h: number;
  high24h: number;
  low24h: number;
  volume24h: number;
  marketCap: number;
}

// Module-level shared state so all components use the same data
let sharedPrices: Record<string, CryptoPriceData> = {};
let listeners: Set<() => void> = new Set();
let fetchInterval: NodeJS.Timeout | null = null;
let subscriberCount = 0;

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

async function fetchPrices() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

    const res = await fetch('/api/prices', {
      signal: controller.signal,
      headers: {
        'Accept': 'application/json',
      },
    });

    clearTimeout(timeoutId);

    if (!res.ok) {
      return;
    }

    const data = await res.json();
    
    // Handle array format from API
    let pricesObj: Record<string, CryptoPriceData> = {};
    
    if (Array.isArray(data)) {
      // Convert array format to object format
      data.forEach((item: any) => {
        if (item.symbol) {
          pricesObj[item.symbol] = {
            price: item.price || 0,
            change24h: item.change24h || 0,
            high24h: item.high24h || 0,
            low24h: item.low24h || 0,
            volume24h: item.volume24h || 0,
            marketCap: item.marketCap || 0,
          };
        }
      });
    } else if (typeof data === 'object' && data !== null) {
      // Handle object format (fallback)
      pricesObj = data;
    }
    
    if (Object.keys(pricesObj).length > 0) {
      sharedPrices = pricesObj;
      notifyListeners();
    }
  } catch {
    // Timeout or network error — continue with cached/mock data
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  subscriberCount++;

  // Start polling if first subscriber
  if (subscriberCount === 1) {
    fetchPrices(); // Initial fetch
    fetchInterval = setInterval(fetchPrices, 30000); // Poll every 30s
  }

  return () => {
    listeners.delete(listener);
    subscriberCount--;
    if (subscriberCount === 0 && fetchInterval) {
      clearInterval(fetchInterval);
      fetchInterval = null;
    }
  };
}

export function useCryptoPrices() {
  const [prices, setPrices] = useState<Record<string, CryptoPriceData>>(sharedPrices);

  useEffect(() => {
    const unsubscribe = subscribe(() => {
      setPrices({ ...sharedPrices });
    });
    // If there are already prices, set them
    if (Object.keys(sharedPrices).length > 0) {
      setPrices({ ...sharedPrices });
    }
    return unsubscribe;
  }, []);

  const getPrice = useCallback(
    (symbol: string): CryptoPriceData | null => {
      return prices[symbol] || null;
    },
    [prices]
  );

  const getLivePrice = useCallback(
    (symbol: string): number => {
      return prices[symbol]?.price || 0;
    },
    [prices]
  );

  return { prices, getPrice, getLivePrice };
}
