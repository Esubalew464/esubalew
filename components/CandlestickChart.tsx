'use client';

import React from 'react';

interface CandleData {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
}

interface CandlestickChartProps {
  priceHistory: number[];
  isTrading: boolean;
  tradeDirection: 'up' | 'down' | null;
  entryPrice: number;
}

export default function CandlestickChart({
  priceHistory,
  isTrading,
  tradeDirection,
  entryPrice,
}: CandlestickChartProps) {
  if (priceHistory.length < 2) return null;

  // Generate candlestick data from price history
  const generateCandles = (prices: number[], candleSize: number = 5): CandleData[] => {
    const candles: CandleData[] = [];
    for (let i = 0; i < prices.length; i += candleSize) {
      const chunk = prices.slice(i, i + candleSize);
      if (chunk.length === 0) continue;

      const open = chunk[0];
      const close = chunk[chunk.length - 1];
      const high = Math.max(...chunk);
      const low = Math.min(...chunk);

      candles.push({
        time: i,
        open,
        high,
        low,
        close,
      });
    }
    return candles;
  };

  const candles = generateCandles(priceHistory);
  if (candles.length === 0) return null;

  const min = Math.min(...candles.map(c => c.low));
  const max = Math.max(...candles.map(c => c.high));
  const range = max - min || 1;

  const chartHeight = 200;
  const chartWidth = candles.length * 12 + 20;
  const candleWidth = 8;
  const candleSpacing = 12;

  return (
    <div className="w-full h-64 relative overflow-hidden rounded-lg bg-background/50 border border-border p-4">
      <svg
        viewBox={`0 0 ${chartWidth} ${chartHeight}`}
        className="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="chartGradBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#3b6fe0" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#3b6fe0" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Background gradient */}
        <rect
          x="0"
          y="0"
          width={chartWidth}
          height={chartHeight}
          fill="url(#chartGradBg)"
          opacity="0.5"
        />

        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = chartHeight * (1 - ratio);
          return (
            <line
              key={`grid-${ratio}`}
              x1="0"
              y1={y}
              x2={chartWidth}
              y2={y}
              stroke="#ffffff"
              strokeWidth="0.5"
              opacity="0.1"
            />
          );
        })}

        {/* Candlesticks */}
        {candles.map((candle, idx) => {
          const x = 10 + idx * candleSpacing;
          const yHigh = chartHeight - ((candle.high - min) / range) * chartHeight;
          const yLow = chartHeight - ((candle.low - min) / range) * chartHeight;
          const yOpen = chartHeight - ((candle.open - min) / range) * chartHeight;
          const yClose = chartHeight - ((candle.close - min) / range) * chartHeight;

          const isGreen = candle.close >= candle.open;
          const bodyTop = Math.min(yOpen, yClose);
          const bodyHeight = Math.abs(yClose - yOpen) || 0.5;

          return (
            <g key={`candle-${idx}`}>
              {/* Wick */}
              <line
                x1={x + candleWidth / 2}
                y1={yHigh}
                x2={x + candleWidth / 2}
                y2={yLow}
                stroke={isGreen ? '#22c55e' : '#ef4444'}
                strokeWidth="1"
                opacity="0.7"
              />
              {/* Body */}
              <rect
                x={x}
                y={bodyTop}
                width={candleWidth}
                height={bodyHeight}
                fill={isGreen ? '#22c55e' : '#ef4444'}
                stroke={isGreen ? '#16a34a' : '#dc2626'}
                strokeWidth="0.5"
              />
            </g>
          );
        })}

        {/* Entry price line when trading */}
        {isTrading && entryPrice > 0 && (
          <line
            x1="0"
            y1={chartHeight - ((entryPrice - min) / range) * chartHeight}
            x2={chartWidth}
            y2={chartHeight - ((entryPrice - min) / range) * chartHeight}
            stroke="#ff7a3c"
            strokeWidth="1"
            strokeDasharray="4,4"
            opacity="0.8"
          />
        )}
      </svg>

      {/* Price labels */}
      <div className="absolute top-2 right-2 text-xs text-muted-foreground font-semibold">
        {max.toFixed(max > 100 ? 2 : 4)}
      </div>
      <div className="absolute bottom-2 right-2 text-xs text-muted-foreground font-semibold">
        {min.toFixed(min > 100 ? 2 : 4)}
      </div>

      {/* Live trade indicator */}
      {isTrading && (
        <div className="absolute top-2 left-2 flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full animate-pulse ${tradeDirection === 'up' ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-xs font-bold text-foreground">LIVE TRADE</span>
        </div>
      )}
    </div>
  );
}
