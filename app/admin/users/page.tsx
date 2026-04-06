'use client';

import React, { useState, useEffect } from 'react';
import { Search, Users, RefreshCw, AlertTriangle, Eye, Copy, Check, Trash2 } from 'lucide-react';

interface User {
  id: string;
  email: string;
  liveBalance: number;
  createdAt?: string;
}

interface UserDetails {
  id: string;
  email: string;
  email_confirmed: boolean;
  created_at: string;
  funding_password: string;
  balance: number;
  phone_number?: string;
  full_name?: string;
  password_set_at?: string;
  last_sign_in_at?: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [viewingUser, setViewingUser] = useState<UserDetails | null>(null);
  const [viewLoading, setViewLoading] = useState(false);
  const [copiedField, setCopiedField] = useState<string>('');
  const [deletingUserId, setDeletingUserId] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [resetPasswordMode, setResetPasswordMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [resettingPassword, setResettingPassword] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch('/api/admin/users', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: `HTTP ${response.status}` }));
        setError(err.error || `Failed to fetch users (${response.status})`);
        setUsers([]);
        return;
      }

      const data = await response.json();
      setUsers(Array.isArray(data) ? data : []);
      setError('');
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error';
      setError(errMsg);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  };

  const viewUserDetails = async (userId: string) => {
    try {
      setViewLoading(true);

      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Failed to fetch user details' }));
        alert('Error fetching user details: ' + (err.error || 'Unknown error'));
        return;
      }

      const data = await response.json();
      setViewingUser(data);
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setViewLoading(false);
    }
  };

  const deleteUser = async (userId: string) => {
    try {
      setDeletingUserId(userId);

      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId, action: 'delete' }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Failed to delete user' }));
        alert('Error deleting user: ' + (err.error || 'Unknown error'));
        setDeletingUserId(null);
        return;
      }

      alert('User deleted successfully');
      setDeleteConfirm(null);
      closeUserModal();
      fetchUsers();
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown error'));
      setDeletingUserId(null);
    }
  };

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(''), 2000);
  };

  const closeUserModal = () => {
    setViewingUser(null);
    setResetPasswordMode(false);
  };

  const resetUserPassword = async () => {
    if (!viewingUser) return;
    if (!newPassword || newPassword.length < 6) {
      alert('Password must be at least 6 characters');
      return;
    }

    try {
      setResettingPassword(true);

      const response = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ userId: viewingUser.id, action: 'resetPassword', newPassword }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: 'Failed to reset password' }));
        alert('Error: ' + (err.error || 'Unknown error'));
        return;
      }

      alert('Password reset successfully');
      setResetPasswordMode(false);
      setNewPassword('');
      viewUserDetails(viewingUser.id);
    } catch (err) {
      alert('Error: ' + (err instanceof Error ? err.message : 'Unknown error'));
    } finally {
      setResettingPassword(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(fetchUsers, 10000);
    return () => clearInterval(interval);
  }, []);

  const filtered = users.filter(u =>
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Users</h1>
          <p className="text-muted-foreground text-sm mt-1">{users.length} registered users</p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary disabled:opacity-50"
          title="Refresh"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="bg-destructive/10 border border-destructive/30 rounded-xl p-4 flex items-center gap-3">
          <AlertTriangle size={18} className="text-destructive shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-destructive">Error: {error}</p>
            <p className="text-xs text-destructive/70 mt-1">Make sure SUPABASE_SERVICE_ROLE_KEY is set in environment variables</p>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
        <input
          type="text"
          placeholder="Search users by email..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-3 bg-card border border-border rounded-xl text-foreground placeholder-muted-foreground focus:border-primary focus:outline-none transition-all text-sm font-semibold"
        />
      </div>

      {/* View User Details Modal */}
      {viewingUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-xl max-w-md w-full space-y-6 p-6 max-h-96 overflow-y-auto">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-foreground">User Details</h2>
              <button
                onClick={closeUserModal}
                className="text-muted-foreground hover:text-foreground p-1 rounded hover:bg-muted transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Email</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={viewingUser.email}
                  readOnly
                  className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm font-mono"
                />
                <button
                  onClick={() => copyToClipboard(viewingUser.email, 'email')}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
                  title="Copy email"
                >
                  {copiedField === 'email' ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* User ID */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">User ID</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={viewingUser.id}
                  readOnly
                  className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm font-mono text-xs"
                />
                <button
                  onClick={() => copyToClipboard(viewingUser.id, 'id')}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
                  title="Copy User ID"
                >
                  {copiedField === 'id' ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Funding Password */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Funding Password</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={viewingUser.funding_password}
                  readOnly
                  className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm font-mono font-bold"
                />
                <button
                  onClick={() => copyToClipboard(viewingUser.funding_password, 'funding_password')}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
                  title="Copy Funding Password"
                >
                  {copiedField === 'funding_password' ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Balance */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Live Balance</label>
              <div className="px-3 py-2 bg-background border border-border rounded-lg text-foreground font-bold text-green-400">
                ${viewingUser.balance.toFixed(2)}
              </div>
            </div>

            {/* Joined Date */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Joined</label>
              <div className="px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm">
                {new Date(viewingUser.created_at).toLocaleString()}
              </div>
            </div>

            {/* Login Password */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Login Password</label>
              {resetPasswordMode ? (
                <div className="space-y-2">
                  <input
                    type="text"
                    placeholder="Enter new password (min 6 characters)"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm font-mono"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={resetUserPassword}
                      disabled={resettingPassword}
                      className="flex-1 py-2 bg-green-600 text-white rounded-lg font-bold hover:bg-green-700 transition-all disabled:opacity-50"
                    >
                      {resettingPassword ? 'Setting...' : 'Set Password'}
                    </button>
                    <button
                      onClick={() => {
                        setResetPasswordMode(false);
                        setNewPassword('');
                      }}
                      className="flex-1 py-2 bg-muted text-foreground rounded-lg font-bold hover:bg-muted/80 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm space-y-2">
                    <div className="flex items-center gap-2">
                      {viewingUser.password_set_at ? (
                        <>
                          <span className="text-green-400">✓</span>
                          <span className="text-green-400 font-semibold">Set on {new Date(viewingUser.password_set_at).toLocaleDateString()}</span>
                        </>
                      ) : (
                        <>
                          <span className="text-yellow-400">⚠</span>
                          <span className="text-yellow-400 font-semibold">Password not set</span>
                        </>
                      )}
                    </div>
                    {viewingUser.last_sign_in_at && (
                      <div className="text-xs text-muted-foreground pt-1 border-t border-border">
                        Last login: {new Date(viewingUser.last_sign_in_at).toLocaleString()}
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => setResetPasswordMode(true)}
                    className="w-full py-2 bg-warning/10 text-warning border border-warning/30 rounded-lg font-bold hover:bg-warning/20 transition-all"
                  >
                    Reset Password
                  </button>
                </>
              )}
            </div>

            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Full Name</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={viewingUser.full_name || ''}
                  readOnly
                  className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm"
                  placeholder="Not set"
                />
                <button
                  onClick={() => copyToClipboard(viewingUser.full_name || '', 'full_name')}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
                  title="Copy Full Name"
                >
                  {copiedField === 'full_name' ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-muted-foreground uppercase">Phone Number</label>
              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  value={viewingUser.phone_number || ''}
                  readOnly
                  className="flex-1 px-3 py-2 bg-background border border-border rounded-lg text-foreground text-sm"
                  placeholder="Not set"
                />
                <button
                  onClick={() => copyToClipboard(viewingUser.phone_number || '', 'phone_number')}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-muted-foreground hover:text-primary"
                  title="Copy Phone Number"
                >
                  {copiedField === 'phone_number' ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* Delete Button */}
            {deleteConfirm === viewingUser.id ? (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-4 space-y-3">
                <p className="text-sm font-semibold text-destructive">Are you sure? This will delete all user data including trades and accounts.</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => deleteUser(viewingUser.id)}
                    disabled={deletingUserId === viewingUser.id}
                    className="flex-1 py-2 bg-destructive text-destructive-foreground rounded-lg font-bold hover:bg-destructive/80 transition-all disabled:opacity-50"
                  >
                    {deletingUserId === viewingUser.id ? 'Deleting...' : 'Confirm Delete'}
                  </button>
                  <button
                    onClick={() => setDeleteConfirm(null)}
                    className="flex-1 py-2 bg-muted text-foreground rounded-lg font-bold hover:bg-muted/80 transition-all"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setDeleteConfirm(viewingUser.id)}
                className="w-full py-2 bg-destructive text-destructive-foreground rounded-lg font-bold hover:bg-destructive/80 transition-all flex items-center justify-center gap-2"
              >
                <Trash2 size={16} /> Delete User
              </button>
            )}

            <button
              onClick={closeUserModal}
              className="w-full py-2 bg-primary text-primary-foreground rounded-lg font-bold hover:bg-primary/80 transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          {loading ? (
            <div className="px-5 py-16 text-center">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-muted-foreground font-semibold">Loading users...</p>
            </div>
          ) : users.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Users size={40} className="text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground font-semibold">No users found</p>
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-background/50">
                  <th className="px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Email</th>
                  <th className="px-5 py-3 text-right text-xs font-bold text-muted-foreground uppercase">Live Balance</th>
                  <th className="px-5 py-3 text-left text-xs font-bold text-muted-foreground uppercase">Joined</th>
                  <th className="px-5 py-3 text-center text-xs font-bold text-muted-foreground uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((user) => (
                  <tr key={user.id} className="border-b border-border/50 hover:bg-background/50 transition-colors">
                    <td className="px-5 py-3 text-sm text-foreground font-semibold">{user.email}</td>
                    <td className="px-5 py-3 text-sm text-right text-green-400 font-bold">${user.liveBalance.toFixed(2)}</td>
                    <td className="px-5 py-3 text-xs text-muted-foreground">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                    </td>
                    <td className="px-5 py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => viewUserDetails(user.id)}
                          disabled={viewLoading}
                          className="p-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-all disabled:opacity-50"
                          title="View user details"
                        >
                          <Eye size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
