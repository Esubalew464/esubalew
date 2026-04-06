'use client';

import { useState, useEffect } from 'react';
import { ArrowRightLeft, Check, AlertTriangle, Eye, EyeOff } from 'lucide-react';

export default function TransferPage() {
  const [recipientEmail, setRecipientEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [note, setNote] = useState('');
  const [liveBalance, setLiveBalance] = useState<number | null>(null);
  const [loadingBalance, setLoadingBalance] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [transferDetails, setTransferDetails] = useState<{
    recipientEmail: string;
    amount: string;
    refId: string;
  } | null>(null);

  const fetchBalance = async () => {
    try {
      const res = await fetch('/api/user/trading-accounts?type=live');
      if (res.ok) {
        const data = await res.json();
        setLiveBalance(typeof data.balance === 'number' ? data.balance : 0);
      }
    } catch {
      setLiveBalance(0);
    } finally {
      setLoadingBalance(false);
    }
  };

  useEffect(() => {
    fetchBalance();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!recipientEmail.trim()) {
      setError('Please enter the recipient email address.');
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setError('Please enter a valid amount.');
      return;
    }
    if (liveBalance !== null && Number(amount) > liveBalance) {
      setError('Insufficient balance.');
      return;
    }
    if (!loginPassword) {
      setError('Please enter your login password.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/user/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: recipientEmail.trim(),
          amount: Number(amount),
          loginPassword,
          note,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Transfer failed. Please try again.');
        return;
      }

      setTransferDetails({
        recipientEmail: recipientEmail.trim(),
        amount,
        refId: data.referenceId || `TXF-${Date.now()}`,
      });
      if (typeof data.newBalance === 'number') {
        setLiveBalance(data.newBalance);
      }
      setSubmitted(true);
    } catch {
      setError('Transfer failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted && transferDetails) {
    return (
      <div className="space-y-6">
        <div className="space-y-2 mb-8">
          <h1 className="text-4xl font-bold text-foreground">Transfer</h1>
        </div>
        <div className="max-w-lg mx-auto text-center space-y-6">
          <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto">
            <Check size={40} className="text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-foreground">Transfer Successful</h2>
          <p className="text-muted-foreground">
            <span className="text-primary font-semibold">${transferDetails.amount} USD</span> has been sent to{' '}
            <span className="text-primary font-semibold">{transferDetails.recipientEmail}</span>
          </p>
          <div className="bg-card border border-border rounded-xl p-4 text-sm space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Transaction ID</span>
              <span className="font-semibold text-foreground font-mono text-xs">{transferDetails.refId}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Recipient</span>
              <span className="font-semibold text-foreground">{transferDetails.recipientEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Amount</span>
              <span className="font-semibold text-primary">${transferDetails.amount} USD</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Status</span>
              <span className="font-semibold text-green-400">Completed</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Remaining Balance</span>
              <span className="font-semibold text-foreground">${(liveBalance ?? 0).toFixed(2)} USD</span>
            </div>
          </div>
          <button
            onClick={() => {
              setSubmitted(false);
              setTransferDetails(null);
              setRecipientEmail('');
              setAmount('');
              setLoginPassword('');
              setNote('');
              fetchBalance();
            }}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:bg-primary/80 transition-all"
          >
            New Transfer
          </button>
        </div>
      </div>
    );
  }

  const balance = liveBalance ?? 0;

  return (
    <div className="space-y-6">
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-foreground">Transfer</h1>
        <p className="text-muted-foreground">Send funds to another Bit Trading user instantly by email</p>
      </div>

      {/* Balance Card */}
      <div className="bg-primary/10 border border-primary/30 rounded-xl p-6">
        <p className="text-sm text-muted-foreground font-semibold mb-1">Available Balance</p>
        {loadingBalance ? (
          <p className="text-2xl font-bold text-muted-foreground animate-pulse">Loading...</p>
        ) : (
          <p className="text-3xl font-bold text-foreground">
            ${balance.toFixed(2)} <span className="text-lg text-muted-foreground">USD</span>
          </p>
        )}
      </div>

      <div className="max-w-2xl mx-auto">
        <div className="bg-card border border-border rounded-xl p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
              <ArrowRightLeft size={24} className="text-primary" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">Internal Transfer</h2>
              <p className="text-sm text-muted-foreground">Send USD to another user on Bit Trading</p>
            </div>
          </div>

          {error && (
            <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-3 mb-6 text-destructive text-sm font-semibold flex items-center gap-2">
              <AlertTriangle size={16} className="flex-shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Recipient Email */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Recipient Email</label>
              <input
                type="email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="Enter recipient's email address"
                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
              />
              <p className="text-xs text-muted-foreground mt-1">The recipient must have an account on Bit Trading</p>
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Amount (USD)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-semibold">$</span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full pl-8 pr-16 py-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setAmount(balance.toFixed(2))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs font-semibold text-primary bg-primary/10 rounded hover:bg-primary/20 transition-all"
                >
                  MAX
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Available: <span className="text-primary font-semibold">${balance.toFixed(2)}</span>
              </p>
            </div>

            {/* Note */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Note (Optional)</label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Add a note for the recipient"
                className="w-full px-4 py-3 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
              />
            </div>

            {/* Login Password */}
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">
                Login Password <span className="text-destructive">*</span>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your login password to confirm"
                  className="w-full px-4 py-3 pr-12 bg-background border border-border rounded-lg text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Required to authorize this transfer</p>
            </div>

            {/* Summary */}
            <div className="bg-background border border-border rounded-lg p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transfer Amount</span>
                <span className="font-semibold text-foreground">${amount || '0.00'} USD</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transfer Fee</span>
                <span className="font-semibold text-green-400">Free</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="text-muted-foreground">Recipient receives</span>
                <span className="font-bold text-primary">${amount || '0.00'} USD</span>
              </div>
            </div>

            {/* Info */}
            <div className="bg-blue-500/5 border border-blue-500/20 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle size={18} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-muted-foreground">
                Internal transfers between Bit Trading users are instant and free. Please verify the recipient email before confirming.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting || !recipientEmail || !amount || !loginPassword}
              className="w-full py-3 bg-primary text-primary-foreground font-semibold rounded-lg hover:bg-primary/80 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? 'Processing Transfer...' : 'Confirm Transfer'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
