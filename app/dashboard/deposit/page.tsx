'use client';

import { useState, useEffect, useRef } from 'react';
import { Copy, Check, ChevronDown, QrCode } from 'lucide-react';
import QRCode from 'qrcode';

interface DepositMethod {
  id: string;
  coin: string;
  network: string;
  address: string;
  icon: string;
  color: string;
}

const depositMethods: DepositMethod[] = [
  {
    id: 'btc',
    coin: 'BTC',
    network: 'Bitcoin',
    address: 'bc1q8puzedx6xfgjufmkhkktxw3vupjdm969v7etkt',
    icon: 'B',
    color: 'from-orange-400 to-orange-600',
  },
  {
    id: 'eth',
    coin: 'ETH',
    network: 'Ethereum',
    address: '0x3350480dc37edf4e9D303683EaBe14E0076804FE',
    icon: 'E',
    color: 'from-blue-400 to-blue-600',
  },
  {
    id: 'sol',
    coin: 'SOL',
    network: 'Solana',
    address: '2aJEE3aswRL9XjfZBfMAAVC6aYzUmouMF1EpQSwRUebY',
    icon: 'S',
    color: 'from-indigo-400 to-indigo-600',
  },
  {
    id: 'bnb',
    coin: 'BNB',
    network: 'BNB Chain',
    address: '0x3350480dc37edf4e9D303683EaBe14E0076804FE',
    icon: 'N',
    color: 'from-yellow-400 to-yellow-600',
  },
  {
    id: 'usdt-tron',
    coin: 'USDT',
    network: 'TRON (TRC20)',
    address: 'TCoHt2MZUyGfFqmDgmj3v2miW9wY8EWDaK',
    icon: 'T',
    color: 'from-green-400 to-green-600',
  },
  {
    id: 'usdt-eth',
    coin: 'USDT',
    network: 'Ethereum (ERC20)',
    address: '0x3350480dc37edf4e9D303683EaBe14E0076804FE',
    icon: 'T',
    color: 'from-green-400 to-green-600',
  },
  {
    id: 'usdt-bnb',
    coin: 'USDT',
    network: 'BNB Chain (BEP20)',
    address: '0x3350480dc37edf4e9D303683EaBe14E0076804FE',
    icon: 'T',
    color: 'from-green-400 to-green-600',
  },
  {
    id: 'usdt-sol',
    coin: 'USDT',
    network: 'Solana (SPL)',
    address: '2aJEE3aswRL9XjfZBfMAAVC6aYzUmouMF1EpQSwRUebY',
    icon: 'T',
    color: 'from-green-400 to-green-600',
  },
  {
    id: 'usdc-base',
    coin: 'USDC',
    network: 'Base',
    address: '0x3350480dc37edf4e9D303683EaBe14E0076804FE',
    icon: 'U',
    color: 'from-sky-400 to-sky-600',
  },
  {
    id: 'usdc-eth',
    coin: 'USDC',
    network: 'Ethereum (ERC20)',
    address: '0x3350480dc37edf4e9D303683EaBe14E0076804FE',
    icon: 'U',
    color: 'from-sky-400 to-sky-600',
  },
  {
    id: 'usdc-bnb',
    coin: 'USDC',
    network: 'BNB Chain (BEP20)',
    address: '0x3350480dc37edf4e9D303683EaBe14E0076804FE',
    icon: 'U',
    color: 'from-sky-400 to-sky-600',
  },
  {
    id: 'usdc-sol',
    coin: 'USDC',
    network: 'Solana (SPL)',
    address: '2aJEE3aswRL9XjfZBfMAAVC6aYzUmouMF1EpQSwRUebY',
    icon: 'U',
    color: 'from-sky-400 to-sky-600',
  },
  {
    id: 'usdc-tron',
    coin: 'USDC',
    network: 'TRON (TRC20)',
    address: 'TCoHt2MZUyGfFqmDgmj3v2miW9wY8EWDaK',
    icon: 'U',
    color: 'from-sky-400 to-sky-600',
  },
];

const coins = [
  { name: 'BTC', label: 'Bitcoin (BTC)', color: 'from-orange-400 to-orange-600' },
  { name: 'ETH', label: 'Ethereum (ETH)', color: 'from-blue-400 to-blue-600' },
  { name: 'SOL', label: 'Solana (SOL)', color: 'from-indigo-400 to-indigo-600' },
  { name: 'BNB', label: 'BNB Chain (BNB)', color: 'from-yellow-400 to-yellow-600' },
  { name: 'USDT', label: 'Tether (USDT)', color: 'from-green-400 to-green-600' },
  { name: 'USDC', label: 'USD Coin (USDC)', color: 'from-sky-400 to-sky-600' },
];

function QRCodeCanvas({ address }: { address: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    if (!canvasRef.current) return;
    setError(false);
    QRCode.toCanvas(canvasRef.current, address, {
      width: 240,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    }).catch(() => setError(true));
  }, [address]);

  if (error) {
    return (
      <div className="w-[240px] h-[240px] flex flex-col items-center justify-center bg-muted rounded-lg gap-2">
        <QrCode className="text-muted-foreground" size={48} />
        <p className="text-xs text-muted-foreground text-center px-4">QR generation failed</p>
      </div>
    );
  }

  return (
    <canvas
      ref={canvasRef}
      className="rounded-lg"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

export default function DepositPage() {
  const [selectedCoin, setSelectedCoin] = useState('BTC');
  const [selectedMethod, setSelectedMethod] = useState<DepositMethod>(depositMethods[0]);
  const [copied, setCopied] = useState(false);
  const [showCoinDropdown, setShowCoinDropdown] = useState(false);

  const availableMethods = depositMethods.filter(m => m.coin === selectedCoin);

  const handleCoinChange = (coin: string) => {
    setSelectedCoin(coin);
    const methods = depositMethods.filter(m => m.coin === coin);
    if (methods.length > 0) {
      setSelectedMethod(methods[0]);
    }
    setShowCoinDropdown(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedMethod.address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const selectedCoinData = coins.find(c => c.name === selectedCoin);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-foreground">Deposit</h1>
        <p className="text-muted-foreground">Send cryptocurrency to your Bit Trading account</p>
      </div>

      {/* Warning */}
      <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
        <p className="text-sm text-yellow-400 font-semibold">
          Important: Only send the selected cryptocurrency to the address below. Sending incorrect coins or using the wrong network will result in permanent loss of funds.
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left - Coin Selection and Network */}
        <div className="lg:col-span-1 space-y-4">
          {/* Coin Selector */}
          <div className="bg-card border border-border rounded-xl p-6">
            <label className="block text-sm font-semibold text-muted-foreground mb-3">Select Coin</label>
            <div className="relative">
              <button
                onClick={() => setShowCoinDropdown(!showCoinDropdown)}
                className="w-full flex items-center justify-between px-4 py-3 bg-background border border-border rounded-lg hover:border-primary/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 bg-gradient-to-br ${selectedCoinData?.color} rounded-full flex items-center justify-center text-white text-xs font-bold`}>
                    {selectedCoin[0]}
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-foreground">{selectedCoin}</p>
                    <p className="text-xs text-muted-foreground">{selectedCoinData?.label}</p>
                  </div>
                </div>
                <ChevronDown size={18} className={`text-muted-foreground transition-transform ${showCoinDropdown ? 'rotate-180' : ''}`} />
              </button>

              {showCoinDropdown && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-card border border-border rounded-lg shadow-xl z-20 overflow-hidden">
                  {coins.map((coin) => (
                    <button
                      key={coin.name}
                      onClick={() => handleCoinChange(coin.name)}
                      className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-primary/10 transition-all ${
                        selectedCoin === coin.name ? 'bg-primary/10 text-primary' : 'text-foreground'
                      }`}
                    >
                      <div className={`w-8 h-8 bg-gradient-to-br ${coin.color} rounded-full flex items-center justify-center text-white text-xs font-bold`}>
                        {coin.name[0]}
                      </div>
                      <div className="text-left">
                        <p className="font-semibold">{coin.name}</p>
                        <p className="text-xs text-muted-foreground">{coin.label}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Network Selection */}
          <div className="bg-card border border-border rounded-xl p-6">
            <label className="block text-sm font-semibold text-muted-foreground mb-3">Select Network</label>
            <div className="space-y-2">
              {availableMethods.map((method) => (
                <button
                  key={method.id}
                  onClick={() => setSelectedMethod(method)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                    selectedMethod.id === method.id
                      ? 'border-primary bg-primary/10 text-primary font-bold'
                      : 'border-border hover:border-primary/50 text-foreground hover:bg-primary/5'
                  }`}
                >
                  <p className="font-semibold text-sm">{method.network}</p>
                  <p className="text-xs text-muted-foreground mt-1 truncate">{method.address}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Deposit Info */}
          <div className="bg-card border border-border rounded-xl p-6 space-y-3">
            <h3 className="font-semibold text-foreground text-sm">Deposit Info</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Minimum Deposit</span>
                <span className="font-semibold text-foreground">$100 USD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Confirmations</span>
                <span className="font-semibold text-foreground">
                  {selectedCoin === 'BTC' ? '3' : selectedCoin === 'SOL' ? '1' : '3'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Expected Arrival</span>
                <span className="font-semibold text-foreground">
                  {selectedCoin === 'BTC' ? '~30 min' : selectedCoin === 'SOL' ? '~1 min' : '~5 min'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right - QR Code and Address */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-xl p-8">
            <div className="text-center mb-6">
              <h2 className="text-xl font-bold text-foreground mb-1">
                {selectedCoin} Deposit Address
              </h2>
              <p className="text-sm text-muted-foreground">
                Network: <span className="text-primary font-semibold">{selectedMethod.network}</span>
              </p>
            </div>

            {/* QR Code — scannable, generated client-side */}
            <div className="flex justify-center mb-8">
              <div className="bg-white border-2 border-border rounded-2xl p-4 shadow-lg inline-block">
                <QRCodeCanvas key={selectedMethod.id} address={selectedMethod.address} />
              </div>
            </div>

            <p className="text-center text-xs text-muted-foreground mb-6">
              Scan the QR code above with your wallet app to auto-fill the address
            </p>

            {/* Address */}
            <div className="space-y-3">
              <label className="block text-sm font-semibold text-muted-foreground">Deposit Address</label>
              <div className="flex items-center gap-2">
                <div className="flex-1 bg-background border border-border rounded-lg px-4 py-3 font-mono text-sm text-foreground break-all select-all">
                  {selectedMethod.address}
                </div>
                <button
                  onClick={handleCopy}
                  title="Copy address"
                  className={`flex-shrink-0 p-3 rounded-lg border transition-all ${
                    copied
                      ? 'bg-green-500/20 border-green-500/50 text-green-400'
                      : 'bg-primary/10 border-primary/30 text-primary hover:bg-primary/20'
                  }`}
                >
                  {copied ? <Check size={20} /> : <Copy size={20} />}
                </button>
              </div>
              {copied && (
                <p className="text-sm text-green-400 font-semibold">Address copied to clipboard!</p>
              )}
            </div>

            {/* Safety Notice */}
            <div className="mt-6 bg-red-500/5 border border-red-500/20 rounded-lg p-4">
              <p className="text-sm text-red-400 font-semibold mb-2">Security Reminder</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>- Only send <span className="font-semibold text-foreground">{selectedCoin}</span> to this address on the <span className="font-semibold text-foreground">{selectedMethod.network}</span> network</li>
                <li>- Sending any other coin or using wrong network will result in permanent loss of funds</li>
                <li>- Double-check the address before sending — scan the QR code when possible</li>
                <li>- After sending, your balance will be credited after network confirmations</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
