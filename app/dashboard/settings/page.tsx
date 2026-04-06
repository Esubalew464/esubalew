'use client';

import { useState, useEffect } from 'react';
import { Bell, LogOut, Check, Copy, Loader, Shield, Mail } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
}

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('account');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [userData, setUserData] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedUserId, setCopiedUserId] = useState(false);

  // Profile fields (read-only display only)
  const [userName, setUserName] = useState('');
  const [userPhone, setUserPhone] = useState('');
  const [saveMessage, setSaveMessage] = useState('');

  // Security: change login password
  const [currentLoginPw, setCurrentLoginPw] = useState('');
  const [newLoginPw, setNewLoginPw] = useState('');
  const [confirmLoginPw, setConfirmLoginPw] = useState('');
  const [loginPwMessage, setLoginPwMessage] = useState('');

  // Two-Factor Authentication (2FA)
  const [twoFaEmail, setTwoFaEmail] = useState('');
  const [twoFaCode, setTwoFaCode] = useState('');
  const [twoFaEnabled, setTwoFaEnabled] = useState(false);
  const [twoFaStep, setTwoFaStep] = useState<'setup' | 'verify' | 'done'>('setup'); // setup, verify, or done
  const [twoFaLoading, setTwoFaLoading] = useState(false);
  const [twoFaMessage, setTwoFaMessage] = useState('');

  // Fetch user profile from Supabase
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/user/profile');
        if (!res.ok) throw new Error('Failed to fetch profile');
        const profile = await res.json();
        setUserData(profile);
        setUserName(profile.full_name || '');
        setUserPhone(profile.phone || '');
      } catch {
        // silently ignore profile fetch errors
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleSaveChanges = async () => {
    if (!userData) return;
    try {
      setSaveMessage('');
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: userName,
          phone: userPhone,
        }),
      });

      if (!res.ok) throw new Error('Failed to save changes');
      const updated = await res.json();
      setUserData(updated);
      setSaveMessage('Changes saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } catch {
      setSaveMessage('Failed to save changes');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleChangeLoginPassword = async () => {
    if (!currentLoginPw || !newLoginPw || !confirmLoginPw) {
      setLoginPwMessage('Please fill in all fields');
      setTimeout(() => setLoginPwMessage(''), 3000);
      return;
    }

    if (newLoginPw.length < 8) {
      setLoginPwMessage('New password must be at least 8 characters');
      setTimeout(() => setLoginPwMessage(''), 3000);
      return;
    }

    if (newLoginPw !== confirmLoginPw) {
      setLoginPwMessage('New passwords do not match');
      setTimeout(() => setLoginPwMessage(''), 3000);
      return;
    }

    try {
      // Use Supabase auth to update password
      const res = await fetch('/api/auth/update-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: currentLoginPw,
          newPassword: newLoginPw,
        }),
      });

      if (!res.ok) {
        const error = await res.json();
        setLoginPwMessage(error.error || 'Failed to change password');
      } else {
        setCurrentLoginPw('');
        setNewLoginPw('');
        setConfirmLoginPw('');
        setLoginPwMessage('Password changed successfully!');
      }
      setTimeout(() => setLoginPwMessage(''), 3000);
    } catch {
      setLoginPwMessage('Failed to change password');
      setTimeout(() => setLoginPwMessage(''), 3000);
    }
  };

  const handleCopyUserId = () => {
    if (userData?.id) {
      navigator.clipboard.writeText(userData.id);
      setCopiedUserId(true);
      setTimeout(() => setCopiedUserId(false), 2000);
    }
  };

  // Load 2FA status on mount
  useEffect(() => {
    const load2FaStatus = async () => {
      try {
        const res = await fetch('/api/auth/2fa/status');
        if (res.ok) {
          const data = await res.json();
          setTwoFaEnabled(data.is_enabled);
        }
      } catch {
        // silently ignore 2FA status errors
      }
    };
    load2FaStatus();
  }, []);

  // Send 2FA verification code
  const handleSend2FaCode = async () => {
    if (!twoFaEmail) {
      setTwoFaMessage('Please enter your email address');
      return;
    }

    try {
      setTwoFaLoading(true);
      setTwoFaMessage('');

      const res = await fetch('/api/auth/2fa/enable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: twoFaEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        setTwoFaMessage(data.error || 'Failed to send code');
        return;
      }

      setTwoFaMessage('Verification code sent! Check your email.');
      setTwoFaStep('verify');
      setTwoFaCode('');
    } catch (error) {
      setTwoFaMessage(error instanceof Error ? error.message : 'Error sending code');
    } finally {
      setTwoFaLoading(false);
    }
  };

  // Verify 2FA code
  const handleVerify2FaCode = async () => {
    if (!twoFaCode || twoFaCode.length !== 6) {
      setTwoFaMessage('Please enter a valid 6-digit code');
      return;
    }

    try {
      setTwoFaLoading(true);
      setTwoFaMessage('');

      const res = await fetch('/api/auth/2fa/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: twoFaCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setTwoFaMessage(data.error || 'Invalid code');
        return;
      }

      setTwoFaMessage('2FA enabled successfully!');
      setTwoFaEnabled(true);
      setTwoFaStep('done');
      setTimeout(() => {
        setTwoFaStep('setup');
        setTwoFaEmail('');
        setTwoFaCode('');
      }, 3000);
    } catch (error) {
      setTwoFaMessage(error instanceof Error ? error.message : 'Error verifying code');
    } finally {
      setTwoFaLoading(false);
    }
  };

  // Disable 2FA
  const handleDisable2Fa = async () => {
    if (!confirm('Are you sure you want to disable 2FA? This will make your account less secure.')) {
      return;
    }

    try {
      setTwoFaLoading(true);
      setTwoFaMessage('');

      const res = await fetch('/api/auth/2fa/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'disable' }),
      });

      if (!res.ok) {
        setTwoFaMessage('Failed to disable 2FA');
        return;
      }

      setTwoFaEnabled(false);
      setTwoFaMessage('2FA has been disabled');
    } catch (error) {
      setTwoFaMessage(error instanceof Error ? error.message : 'Error disabling 2FA');
    } finally {
      setTwoFaLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      if (res.ok) {
        // Clear browser history and redirect
        window.location.href = '/auth/signin';
      }
    } catch {
      // silently ignore logout errors
    }
  };

  const tabs = [
    { id: 'account', label: 'Account', icon: '⚙️' },
    { id: 'security', label: 'Security', icon: '🔒' },
    { id: 'notifications', label: 'Notifications', icon: '🔔' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen gap-3">
        <Loader size={32} className="text-muted-foreground/30 animate-spin" />
        <p className="text-muted-foreground font-semibold">Loading settings...</p>
      </div>
    );
  }

  const registeredEmail = userData?.email || 'Loading...';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-foreground">Settings</h1>
        <p className="text-muted-foreground">Manage your account and preferences</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border flex-wrap">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-semibold transition-all duration-300 relative group hover:font-bold ${
              activeTab === tab.id ? 'text-primary' : 'text-muted-foreground hover:text-primary'
            }`}
          >
            <span className="mr-2">{tab.icon}</span>
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-secondary" />
            )}
          </button>
        ))}
      </div>

      {/* Account Settings */}
      {activeTab === 'account' && (
        <div className="space-y-6">
          {/* User ID and Email Header */}
          <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border border-primary/30 rounded-xl p-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Registered Email</p>
                <p className="text-lg font-bold text-foreground break-all">{registeredEmail}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground uppercase mb-2">Your User ID</p>
                <div className="flex gap-2 items-center">
                  <p className="text-lg font-bold text-primary font-mono">{userData?.id?.slice(0, 8) || '...'}</p>
                  <button
                    onClick={handleCopyUserId}
                    className="px-3 py-1 bg-primary/20 text-primary rounded-lg hover:bg-primary/30 transition-all flex items-center gap-1 text-sm"
                  >
                    {copiedUserId ? <Check size={14} /> : <Copy size={14} />}
                    {copiedUserId ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Profile */}
          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
            <h3 className="text-lg font-bold mb-6 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary">
              Profile Information
            </h3>

            <div className="space-y-4">
              <div className="flex items-center gap-6">
                <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center text-white text-3xl font-bold hover:scale-110 transition-transform">
                  {userName ? userName.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <h4 className="text-lg font-bold text-foreground">{userName || 'User'}</h4>
                  <p className="text-sm text-muted-foreground">Premium Member</p>
                </div>
              </div>

              <div className="space-y-3">
                {/* Email Address (read-only) */}
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Email Address</label>
                  <input
                    type="email"
                    value={registeredEmail}
                    readOnly
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground/70 cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Email cannot be changed after registration</p>
                </div>

                {/* Full Name (read-only) */}
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Full Name</label>
                  <input
                    type="text"
                    value={userName}
                    readOnly
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground/70 cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Full name cannot be changed after registration</p>
                </div>

                {/* Phone Number (read-only) */}
                <div>
                  <label className="text-sm font-semibold text-foreground mb-2 block">Phone Number</label>
                  <input
                    type="tel"
                    value={userPhone}
                    readOnly
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground/70 cursor-not-allowed"
                  />
                  <p className="text-xs text-muted-foreground mt-1">Phone number cannot be changed after registration</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Security Settings */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          {/* Change Login Password */}
          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
            <h3 className="text-lg font-bold mb-6 text-foreground">Change Password</h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block">Current Password</label>
                <input
                  type="password"
                  value={currentLoginPw}
                  onChange={(e) => setCurrentLoginPw(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all text-foreground placeholder-muted-foreground"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block">New Password</label>
                <input
                  type="password"
                  value={newLoginPw}
                  onChange={(e) => setNewLoginPw(e.target.value)}
                  placeholder="Min 8 characters"
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all text-foreground placeholder-muted-foreground"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-foreground mb-2 block">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmLoginPw}
                  onChange={(e) => setConfirmLoginPw(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-4 py-2 bg-background border border-border rounded-lg hover:border-primary/50 focus:border-primary focus:outline-none transition-all text-foreground placeholder-muted-foreground"
                />
              </div>

              {loginPwMessage && (
                <div className={`px-4 py-3 rounded-lg text-sm font-semibold ${
                  loginPwMessage.includes('successfully')
                    ? 'bg-green-500/20 border border-green-500/50 text-green-400'
                    : 'bg-red-500/20 border border-red-500/50 text-red-400'
                }`}>
                  {loginPwMessage}
                </div>
              )}

              <button
                onClick={handleChangeLoginPassword}
                className="w-full px-6 py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary/80 hover:shadow-lg hover:shadow-primary/50 transition-all duration-300 transform hover:scale-105"
              >
                Change Password
              </button>
            </div>
          </div>

          {/* Two-Factor Authentication */}
          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
            <div className="flex items-center gap-3 mb-4">
              <Shield size={20} className="text-primary" />
              <h3 className="text-lg font-bold text-foreground">Two-Factor Authentication (2FA)</h3>
            </div>

            {twoFaEnabled ? (
              <div className="space-y-4">
                <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
                  <p className="text-sm text-green-400 font-semibold">✓ 2FA is enabled for your account</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Your account is protected with email-based two-factor authentication.
                </p>
                <button
                  onClick={handleDisable2Fa}
                  disabled={twoFaLoading}
                  className="w-full px-4 py-2 bg-red-500/20 border border-red-500/50 text-red-400 rounded-lg font-semibold hover:bg-red-500/30 transition-all disabled:opacity-50"
                >
                  {twoFaLoading ? 'Disabling...' : 'Disable 2FA'}
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Protect your account with email-based two-factor authentication. You'll receive a code via email when logging in.
                </p>

                {twoFaStep === 'setup' && (
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">Email Address</label>
                      <div className="flex items-center gap-2">
                        <Mail size={18} className="text-muted-foreground" />
                        <input
                          type="email"
                          placeholder="Enter your email"
                          value={twoFaEmail}
                          onChange={(e) => setTwoFaEmail(e.target.value)}
                          className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground placeholder-muted-foreground focus:outline-none focus:border-primary"
                        />
                      </div>
                    </div>
                    <button
                      onClick={handleSend2FaCode}
                      disabled={twoFaLoading}
                      className="w-full px-4 py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary/80 transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {twoFaLoading ? (
                        <>
                          <Loader size={18} className="animate-spin" /> Sending...
                        </>
                      ) : (
                        <>
                          <Mail size={18} /> Send Verification Code
                        </>
                      )}
                    </button>
                  </div>
                )}

                {twoFaStep === 'verify' && (
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-500/10 border border-blue-500/30 rounded-lg">
                      <p className="text-sm text-blue-400">
                        Check your email for a 6-digit verification code. It expires in 10 minutes.
                      </p>
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-foreground mb-2 block">Verification Code</label>
                      <input
                        type="text"
                        placeholder="000000"
                        value={twoFaCode}
                        onChange={(e) => setTwoFaCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                        maxLength="6"
                        className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-center text-2xl font-mono placeholder-muted-foreground focus:outline-none focus:border-primary"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleVerify2FaCode}
                        disabled={twoFaLoading || twoFaCode.length !== 6}
                        className="flex-1 px-4 py-3 bg-primary text-white rounded-lg font-bold hover:bg-primary/80 transition-all disabled:opacity-50"
                      >
                        {twoFaLoading ? 'Verifying...' : 'Verify Code'}
                      </button>
                      <button
                        onClick={() => {
                          setTwoFaStep('setup');
                          setTwoFaCode('');
                          setTwoFaMessage('');
                        }}
                        className="px-4 py-3 bg-muted text-foreground rounded-lg font-bold hover:bg-muted/80 transition-all"
                      >
                        Back
                      </button>
                    </div>
                  </div>
                )}

                {twoFaStep === 'done' && (
                  <div className="p-4 bg-green-500/10 border border-green-500/30 rounded-lg flex items-center gap-3">
                    <Check size={20} className="text-green-400" />
                    <p className="text-sm text-green-400 font-semibold">2FA has been successfully enabled!</p>
                  </div>
                )}

                {twoFaMessage && (
                  <div
                    className={`p-3 rounded-lg text-sm ${
                      twoFaMessage.includes('success') || twoFaMessage.includes('sent')
                        ? 'bg-green-500/10 border border-green-500/30 text-green-400'
                        : 'bg-red-500/10 border border-red-500/30 text-red-400'
                    }`}
                  >
                    {twoFaMessage}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Logout */}
          <div className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300">
            <h3 className="text-lg font-bold mb-4 text-foreground">Session</h3>
            <p className="text-sm text-muted-foreground mb-4">Click below to logout from your account</p>
            <button
              onClick={handleLogout}
              className="w-full px-6 py-3 bg-red-500/20 border border-red-500/50 text-red-400 rounded-lg font-bold hover:bg-red-500/30 transition-all flex items-center justify-center gap-2"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      )}

      {/* Notifications Settings */}
      {activeTab === 'notifications' && (
        <div className="space-y-4">
          {[
            { title: 'Price Alerts', desc: 'Get notified when price targets are reached', icon: '💹' },
            { title: 'Trade Confirmations', desc: 'Receive confirmation for all trades', icon: '✅' },
            { title: 'Deposit/Withdrawal', desc: 'Get notified of account changes', icon: '💰' },
            { title: 'Market News', desc: 'Daily crypto market updates', icon: '📰' },
            { title: 'Security Alerts', desc: 'Important account security notifications', icon: '🔔' },
          ].map((notif, i) => (
            <div
              key={i}
              className="bg-card border border-border rounded-xl p-6 hover:shadow-lg transition-all duration-300 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{notif.icon}</span>
                  <div>
                    <h4 className="font-bold text-foreground group-hover:text-primary transition-colors">{notif.title}</h4>
                    <p className="text-sm text-muted-foreground">{notif.desc}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    defaultChecked={notificationsEnabled}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-border peer-focus:outline-none rounded-full peer peer-checked:bg-primary transition-all"></div>
                  <span className="absolute left-1 w-4 h-4 bg-white rounded-full peer-checked:translate-x-5 transition-transform"></span>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
