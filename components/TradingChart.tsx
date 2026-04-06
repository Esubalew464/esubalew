'use client';

import { useMemo } from 'react';

// Map internal symbols → TradingView tickers
const TRADINGVIEW_SYMBOL_MAP: Record<string, string> = {
  // Crypto — use BINANCE feed
  BTC:  'BINANCE:BTCUSDT',
  ETH:  'BINANCE:ETHUSDT',
  SOL:  'BINANCE:SOLUSDT',
  BNB:  'BINANCE:BNBUSDT',
  XRP:  'BINANCE:XRPUSDT',
  DOGE: 'BINANCE:DOGEUSDT',
  ADA:  'BINANCE:ADAUSDT',
  AVAX: 'BINANCE:AVAXUSDT',
  DOT:  'BINANCE:DOTUSDT',
  LINK: 'BINANCE:LINKUSDT',
  USDC: 'BINANCE:USDCUSDT',

  // Commodities — TVC symbols
  GOLD:      'TVC:GOLD',
  SILVER:    'TVC:SILVER',
  PLATINUM:  'TVC:PLATINUM',
  PALLADIUM: 'TVC:PALLADIUM',
  COPPER:    'TVC:COPPER',
  CRUDE:     'TVC:USOIL',

  // Forex — FX feed
  'EUR/USD': 'FX:EURUSD',
  'GBP/USD': 'FX:GBPUSD',
  'USD/JPY': 'FX:USDJPY',
  'AUD/USD': 'FX:AUDUSD',
  'USD/CAD': 'FX:USDCAD',
  'CHF/USD': 'FX:USDCHF',
};

interface TradingChartProps {
  symbol: string;
  isTrading: boolean;
  countdown: number;
  tradeDirection: 'up' | 'down' | null;
  entryPrice: number;
}

export function TradingChart({
  symbol,
  isTrading,
  countdown,
  tradeDirection,
  entryPrice,
}: TradingChartProps) {
  const tvSymbol = TRADINGVIEW_SYMBOL_MAP[symbol] ?? `BINANCE:${symbol}USDT`;

  // Build the TradingView widget embed URL.
  // Using the /widgetembed/ URL with query params is the most reliable
  // way to ensure a fresh chart loads for every symbol change.
  const widgetUrl = useMemo(() => {
    const params = new URLSearchParams({
      symbol: tvSymbol,
      interval: '1',
      timezone: 'Etc/UTC',
      theme: 'dark',
      style: '1',
      locale: 'en',
      backgroundColor: 'rgba(13,17,28,1)',
      gridColor: 'rgba(255,255,255,0.04)',
      hide_top_toolbar: 'false',
      hide_legend: 'false',
      hide_side_toolbar: 'true',
      allow_symbol_change: 'false',
      save_image: 'false',
      calendar: 'false',
      hide_volume: 'false',
      support_host: 'https://www.tradingview.com',
    });
    return `https://s.tradingview.com/widgetembed/?${params.toString()}`;
  }, [tvSymbol]);

  const formatPrice = (price: number) => {
    if (price > 100) return price.toFixed(2);
    if (price > 1)   return price.toFixed(4);
    return price.toFixed(6);
  };

  return (
    <div className="relative w-full h-[340px] rounded-xl overflow-hidden border border-border bg-[#0d111c]">
      {/*
        Key the iframe on tvSymbol so React fully unmounts and remounts it
        whenever the symbol changes — guaranteeing a fresh TradingView chart.
      */}
      <iframe
        key={tvSymbol}
        src={widgetUrl}
        title={`TradingView chart — ${tvSymbol}`}
        frameBorder="0"
        allowTransparency={true}
        scrolling="no"
        allowFullScreen={false}
        className="w-full h-full"
        style={{ display: 'block', width: '100%', height: '100%' }}
      />

      {/* Trade countdown overlay */}
      {isTrading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="bg-background/90 backdrop-blur-sm border-2 border-primary rounded-2xl p-6 text-center shadow-2xl">
            <div
              className={`text-4xl mb-2 font-bold ${
                tradeDirection === 'up' ? 'text-green-400' : 'text-red-400'
              }`}
            >
              {tradeDirection === 'up' ? '▲' : '▼'}
            </div>
            <div
              className={`text-5xl font-bold ${
                countdown <= 10 ? 'text-red-400 animate-pulse' : 'text-foreground'
              }`}
            >
              {countdown}
            </div>
            <div className="text-xs text-muted-foreground mt-1">seconds</div>
            {entryPrice > 0 && (
              <div className="mt-3 text-xs text-muted-foreground">
                Entry:{' '}
                <span className="text-amber-400 font-mono">
                  ${formatPrice(entryPrice)}
                </span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
