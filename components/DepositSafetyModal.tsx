'use client';

import { AlertTriangle, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface DepositSafetyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DepositSafetyModal({
  isOpen,
  onClose,
}: DepositSafetyModalProps) {
  const [showNotification, setShowNotification] = useState(true);

  useEffect(() => {
    // Hide notification after 5 seconds
    if (isOpen) {
      const timer = setTimeout(() => {
        setShowNotification(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      {/* Notification Banner */}
      {showNotification && (
        <div className="fixed top-0 right-0 left-0 bg-primary text-white px-4 sm:px-6 py-4 flex items-start justify-between gap-4 animate-in fade-in slide-in-from-top z-50">
          <p className="text-xs sm:text-sm">
            To view your password or add a note about it, click the key icon
          </p>
          <button
            onClick={() => setShowNotification(false)}
            className="flex-shrink-0 text-white hover:text-gray-200"
          >
            <X size={20} />
          </button>
        </div>
      )}

      {/* Modal */}
      <div className="bg-card border border-border rounded-2xl p-4 sm:p-8 max-w-2xl w-full shadow-2xl animate-in fade-in zoom-in-95 duration-300 my-4 sm:my-auto">
        {/* Header */}
        <div className="flex items-start gap-3 sm:gap-4 mb-6">
          <div className="flex-shrink-0">
            <AlertTriangle className="w-6 sm:w-8 h-6 sm:h-8 text-destructive" />
          </div>
          <div>
            <h2 className="text-lg sm:text-2xl font-bold text-foreground">
              Important deposit safety notice
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground mt-1">
              Please read carefully before sending any funds to your{' '}
              <span className="text-secondary font-semibold">Bit trading</span>{' '}
              account.
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4 sm:space-y-6 mb-6 sm:mb-8 max-h-64 sm:max-h-none overflow-y-auto">
          {/* Main Information */}
          <div className="bg-input/50 border border-border rounded-lg p-3 sm:p-4">
            <p className="text-xs sm:text-sm text-foreground mb-3 sm:mb-4">
              When you deposit crypto, always generate the address from the{' '}
              <span className="text-accent font-semibold">Deposit</span> page
              after selecting the exact{' '}
              <span className="font-semibold text-foreground">coin</span> and{' '}
              <span className="font-semibold text-foreground">network</span> you
              want to use.
            </p>

            {/* Bullet Points */}
            <ul className="space-y-2 sm:space-y-3">
              <li className="flex gap-2 sm:gap-3">
                <span className="text-accent font-bold flex-shrink-0">•</span>
                <span className="text-xs sm:text-sm text-foreground">
                  Only send funds to the address{' '}
                  <span className="font-semibold">shown on the deposit screen</span> for that
                  coin and network.
                </span>
              </li>
              <li className="flex gap-2 sm:gap-3">
                <span className="text-accent font-bold flex-shrink-0">•</span>
                <span className="text-xs sm:text-sm text-foreground">
                  Do <span className="font-semibold text-destructive">not</span> reuse old addresses from other coins, networks, or
                  exchanges.
                </span>
              </li>
              <li className="flex gap-2 sm:gap-3">
                <span className="text-accent font-bold flex-shrink-0">•</span>
                <span className="text-xs sm:text-sm text-foreground">
                  If you send crypto to the wrong coin, network, or address,{' '}
                  <span className="text-destructive font-semibold">
                    your funds may be permanently lost
                  </span>{' '}
                  and cannot be recovered.
                </span>
              </li>
            </ul>
          </div>

          {/* Disclaimer */}
          <div className="bg-input/50 border border-border rounded-lg p-3 sm:p-4">
            <p className="text-xs sm:text-sm text-foreground">
              By continuing to use deposits you confirm that you understand that all
              deposits must be sent only to the address displayed in the deposit
              screen for the selected coin and network.
            </p>
          </div>
        </div>

        {/* Button */}
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-6 sm:px-8 py-2 sm:py-3 bg-gradient-to-r from-accent to-accent/80 text-accent-foreground font-semibold text-sm sm:text-base rounded-lg hover:shadow-lg transition-all duration-300"
          >
            I understand
          </button>
        </div>
      </div>
    </div>
  );
}
