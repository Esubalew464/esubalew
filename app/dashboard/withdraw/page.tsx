'use client';

import { useState, useEffect } from 'react';
import { AlertTriangle, ChevronDown, Check } from 'lucide-react';

const networks = [
  { id: 'erc20', name: 'ERC20 (Ethereum)', coin: 'USDT', fee: '5 USDT' },
  { id: 'trc20', name: 'TRC20 (Tron)', coin: 'USDT', fee: '1 USDT' },
  { id: 'bep20', name: 'BEP20 (BSC)', coin: 'USDT', fee: '0.5 USDT' },
  { id: 'sol-usdt', name: 'Solana (SPL)', coin: 'USDT', fee: '0.1 USDT' },
  { id: 'btc', name: 'Bitcoin', coin: 'BTC', fee: '0.0005 BTC' },
  { id: 'eth', name: 'Ethereum', coin: 'ETH', fee: '0.005 ETH' },
  { id: 'sol', name: 'Solana', coin: 'SOL', fee: '0.01 SOL' },
];

const coins = [
  { name: 'USDT', label: 'Tether (USDT)', color: 'from-green-400 to-green-600' },
  { name: 'BTC', label: 'Bitcoin (BTC)', color: 'from-orange-400 to-orange-600' },
  { name: 'ETH', label: 'Ethereum (ETH)', color: 'from-blue-400 to-blue-600' },
  { name: 'SOL', label: 'Solana (SOL)', color: 'from-indigo-400 to-indigo-600' },
];

export default function WithdrawPage() {
  const [selectedCoin, setSelectedCoin] = useState('USDT');
  const [selectedNetwork, setSelectedNetwork] = useState('erc20');
  const [address, setAddress] = useState('');
  const [amount, setAmount] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [liveBalance, setLiveBalance] = useState(0);
  const [showCoinDropdown, setShowCoinDropdown] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const refreshBalance = async () => {
    try {
      const response = await fetch('/api/user/trading-accounts?type=live', {
        credentials: 'include',
      });
      if (response.ok) {
        const account = await response.json();
        setLiveBalance(account.balance || 0);
      } else {
        setLiveBalance(0);
      }
    } catch {
      setLiveBalance(0);
    }
  };

  useEffect(() => {
    refreshBalance();
    const interval = setInterval(refreshBalance, 10000);
    return () => clearInterval(interval);
  }, []);

  const availableNetworks = networks.filter(n => n.coin === selectedCoin);
  const selectedNetworkData = networks.find(n => n.id === selectedNetwork);
  const selectedCoinData = coins.find(c => c.name === selectedCoin);

  const handleCoinChange = (coin: string) => {
    setSelectedCoin(coin);
    const available = networks.filter(n => n.coin === coin);
    if (available.length > 0) {
      setSelectedNetwork(available[0].id);
    }
    setShowCoinDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!address.trim()) {
      setError('Please enter a withdrawal address');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (Number(amount) < 500) {
      setError('Minimum withdrawal amount is $500 USD');
      return;
    }
    if (Number(amount) > liveBalance) {
      setError('Insufficient balance');
      return;
    }
    if (!loginPassword || loginPassword.length < 6) {
      setError('Please enter your login password (minimum 6 characters)');
      return;
    }

    setSubmitting(true);

    try {
      // Verify login password server-side — keeps credentials out of the browser
      const verifyRes = await fetch('/api/user/verify-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ password: loginPassword }),
      });
      if (!verifyRes.ok) {
        const err = await verifyRes.json();
        setError(err.error || 'Incorrect login password. Please try again.');
        setSubmitting(false);
        return;
      }

      // Submit withdrawal to database via API
      const response = await fetch('/api/user/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          amount: Number(amount),
          coin: selectedCoin,
          network: selectedNetworkData?.name || 'Unknown',
          networkId: selectedNetwork,
          address: address.trim(),
          description: `Withdrawal via ${selectedNetworkData?.name}`,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        setError(errorData.error || 'Failed to submit withdrawal');
        setSubmitting(false);
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 800));
      setSubmitting(false);
      setSubmitted(true);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Failed to submit withdrawal');
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="space-y-6">
        <div className="space-y-2 mb-8">
          <h1 className="text-4xl font-bold text-foreground">Withdraw</h1>
        </div>
        <div className="max-w-lg mx-auto text-center space-y-6">
          <div className="w-20 h-20 bg-yellow-500/20 rounded-full flex items-center justify-center mx-auto">
            <Check size={40} className="text-yellow-400" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Withdrawal Request Submitted</h2>
          <p className="text-muted-foreground">
            Your withdrawal request for <span className="text-primary font-semibold">{amount} {selectedCoin}</span> has been submitted and is pending review. You will be notified once it is processed.
          </p>
          <div className="bg-card border border-border rounded-xl p-4 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Coin</span>
              <span className="font-semibold text-foreground">{selectedCoin}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Network</span>
              <span className="font-semibold text-foreground">{selectedNetworkData?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Address</span>
              <span className="font-semibold text-foreground truncate ml-4 max-w-[200px]">{address}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold text-foreground">{amount} {selectedCoin}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="font-semibold text-yellow-400">Pending Review</span>
            </div>
          </div>
          <button
            onClick={() => { setSubmitted(false); setAmount(''); setAddress(''); setLoginPassword(''); }}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/80 transition-all"
          >
            New Withdrawal
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-foreground">Withdraw</h1>
        <p className="text-muted-foreground">Withdraw cryptocurrency from your account</p>
      </div>

      {/* Balance Card */}
      <div className="bg-primary/10 border border-primary/30 rounded-xl p-6">
        <p className="text-sm text-muted-foreground font-semibold mb-1">Available Balance</p>
        <p className="text-3xl font-bold text-foreground">${liveBalance.toFixed(2)} <span className="text-lg text-muted-foreground">USD</span></p>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left - Selection */}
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
              {availableNetworks.map((network) => (
                <button
                  key={network.id}
                  onClick={() => setSelectedNetwork(network.id)}
                  className={`w-full text-left px-4 py-3 rounded-lg border transition-all ${
                    selectedNetwork === network.id
                      ? 'border-primary bg-primary/10 text-primary font-bold'
                      : 'border-border hover:border-primary/50 text-foreground hover:bg-primary/5'
                  }`}
                >
                  <p className="font-semibold text-sm">{network.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">Fee: {network.fee}</p>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right - Form */}
        <div className="lg:col-span-2">
          <div className="bg-card border border-border rounded-xl p-8">
            <h2 className="text-xl font-bold text-foreground mb-6">Withdrawal Details</h2>

            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 mb-6 text-destructive text-sm font-semibold">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Withdrawal Address</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder={`Enter ${selectedCoin} ${selectedNetworkData?.name} address`}
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition font-mono text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Amount</label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition pr-20"
                  />
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold text-sm">{selectedCoin}</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Available: <span className="text-primary font-semibold">${liveBalance.toFixed(2)} USD</span>
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">Login Password</label>
                <input
                  type="password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your login password to confirm"
                  className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                />
              </div>

              {/* Summary */}
              <div className="bg-background border border-border rounded-lg p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Network</span>
                  <span className="font-semibold text-foreground">{selectedNetworkData?.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Network Fee</span>
                  <span className="font-semibold text-foreground">{selectedNetworkData?.fee}</span>
                </div>
                <div className="flex justify-between border-t border-border pt-2">
                  <span className="text-muted-foreground">You will receive</span>
                  <span className="font-bold text-primary">{amount || '0.00'} {selectedCoin}</span>
                </div>
              </div>

              {/* Warning */}
              <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-lg p-4 flex items-start gap-3">
                <AlertTriangle size={18} className="text-yellow-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-muted-foreground">
                  Please ensure the withdrawal address and network are correct. Withdrawals to wrong addresses cannot be reversed.
                </p>
              </div>

              <button
                type="submit"
                disabled={submitting || !address || !amount || !loginPassword}
                className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? 'Processing...' : 'Submit Withdrawal'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
