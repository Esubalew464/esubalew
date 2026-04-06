// Admin store - manages admin state and cross-user data via localStorage
// All users register themselves in a shared user registry
// Uses BroadcastChannel for cross-tab sync

export interface RegisteredUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
  isDemo: boolean;
  liveBalance: number;
  demoBalance: number;
  totalTrades: number;
  tradeControl: 'auto' | 'win' | 'lose';
}

export interface ChatMessage {
  id: string;
  userId: string;
  role: 'user' | 'admin' | 'support';
  content: string;
  imageUrl?: string;
  timestamp: string;
  read: boolean;
}

export interface ChatThread {
  userId: string;
  userName: string;
  userEmail: string;
  messages: ChatMessage[];
  unreadCount: number;
  lastMessage: string;
  lastTimestamp: string;
}

const USERS_REGISTRY_KEY = 'bittrading_users_registry';
const USERS_DB_KEY = 'bittrading_users_db'; // Multi-user credential store
const CHAT_THREADS_KEY = 'bittrading_chat_threads';
const ADMIN_AUTH_KEY = 'bittrading_admin_auth';
const TRADE_CONTROL_KEY = 'bittrading_trade_control';
const ACCOUNTS_DB_KEY = 'bittrading_accounts_db'; // Per-user trading accounts

// DEPRECATED: This localStorage-based admin system is legacy code.
// Real admin authentication now uses server-side session cookies via /api/admin/auth
// These constants are kept for backward compatibility but should NOT be used.
const ADMIN_EMAIL = ''; // Intentionally blank - use env vars on server
const ADMIN_PASSWORD = ''; // Intentionally blank - use env vars on server

// ---- BroadcastChannel for cross-tab sync ----
let channel: BroadcastChannel | null = null;
function getChannel(): BroadcastChannel | null {
  if (typeof window === 'undefined') return null;
  if (!channel) {
    try {
      channel = new BroadcastChannel('bittrading_sync');
    } catch {
      // BroadcastChannel not supported
    }
  }
  return channel;
}

export function broadcastUpdate(type: string, data?: Record<string, unknown>) {
  const ch = getChannel();
  if (ch) {
    ch.postMessage({ type, data, timestamp: Date.now() });
  }
}

export function onBroadcast(handler: (msg: { type: string; data?: Record<string, unknown> }) => void): () => void {
  const ch = getChannel();
  if (!ch) return () => {};
  const listener = (e: MessageEvent) => handler(e.data);
  ch.addEventListener('message', listener);
  return () => ch.removeEventListener('message', listener);
}

// ---- Admin Auth ----
// Track password version to invalidate old sessions
const ADMIN_PASSWORD_VERSION_KEY = 'bittrading_admin_pwd_version';
const CURRENT_PASSWORD_VERSION = '1';

function getPasswordVersion(): string {
  if (typeof window === 'undefined') return CURRENT_PASSWORD_VERSION;
  return localStorage.getItem(ADMIN_PASSWORD_VERSION_KEY) || '0';
}

export function invalidateAllAdminSessions() {
  if (typeof window === 'undefined') return;
  // Increment version to invalidate all old sessions
  localStorage.setItem(ADMIN_PASSWORD_VERSION_KEY, CURRENT_PASSWORD_VERSION);
  localStorage.removeItem(ADMIN_AUTH_KEY);
}

/**
 * @deprecated This localStorage-based admin login is legacy code.
 * Real admin authentication is handled server-side via /api/admin/auth
 * This function now always returns false to prevent accidental use.
 */
export function adminLogin(_email: string, _password: string): boolean {
  console.warn('[DEPRECATED] adminLogin() is no longer supported. Use /api/admin/auth instead.');
  return false;
}

export function isAdminAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  const auth = localStorage.getItem(ADMIN_AUTH_KEY);
  if (!auth) return false;
  try {
    const authData = JSON.parse(auth);
    // Check if session password version matches current version
    // If not, session is invalidated (password was changed)
    if (authData.passwordVersion !== CURRENT_PASSWORD_VERSION) {
      localStorage.removeItem(ADMIN_AUTH_KEY);
      return false;
    }
    return authData.isAuthenticated === true;
  } catch {
    return false;
  }
}

export function adminLogout() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(ADMIN_AUTH_KEY);
  }
}

// ---- Multi-User Credential Database ----
export interface UserCredential {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  loginPassword: string;
  fundsPassword: string;
  isDemo: boolean;
  createdAt: string;
}

export function getUsersDB(): UserCredential[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(USERS_DB_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveUsersDB(users: UserCredential[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
}

export function findUserByEmail(email: string): UserCredential | null {
  return getUsersDB().find(u => u.email === email) || null;
}

export function createUser(user: Omit<UserCredential, 'id' | 'createdAt'>): UserCredential {
  const users = getUsersDB();
  const existing = users.find(u => u.email === user.email);
  if (existing) {
    throw new Error('User with this email already exists');
  }
  const newUser: UserCredential = {
    ...user,
    id: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsersDB(users);

  // Also register in admin registry
  registerUserInRegistry({
    id: newUser.id,
    firstName: newUser.firstName,
    lastName: newUser.lastName,
    email: newUser.email,
    phone: newUser.phone,
    isDemo: newUser.isDemo,
    createdAt: newUser.createdAt,
  });

  // Create their trading account
  createUserAccount(newUser.id);

  return newUser;
}

export function authenticateUser(email: string, password: string): UserCredential | null {
  const user = findUserByEmail(email);
  if (!user) return null;
  if (user.loginPassword !== password) return null;
  return user;
}

// ---- Per-User Trading Accounts ----
export interface UserTradingAccount {
  userId: string;
  liveBalance: number;
  demoBalance: number;
  trades: TradeRecordStored[];
}

export interface TradeRecordStored {
  id: string;
  pair: string;
  market: string;
  direction: 'up' | 'down';
  amount: number;
  duration: 60 | 90 | 120 | 180;
  entryPrice: number;
  exitPrice: number;
  result: 'win' | 'loss';
  profit: number;
  timestamp: string;
  accountType: 'live' | 'demo';
}

function getAllAccounts(): Record<string, UserTradingAccount> {
  if (typeof window === 'undefined') return {};
  const raw = localStorage.getItem(ACCOUNTS_DB_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveAllAccounts(accounts: Record<string, UserTradingAccount>) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ACCOUNTS_DB_KEY, JSON.stringify(accounts));
}

export function createUserAccount(userId: string) {
  const accounts = getAllAccounts();
  if (!accounts[userId]) {
    accounts[userId] = {
      userId,
      liveBalance: 0,
      demoBalance: 10000,
      trades: [],
    };
    saveAllAccounts(accounts);
  }
}

export function getUserAccount(userId: string): UserTradingAccount {
  const accounts = getAllAccounts();
  if (!accounts[userId]) {
    accounts[userId] = {
      userId,
      liveBalance: 0,
      demoBalance: 10000,
      trades: [],
    };
    saveAllAccounts(accounts);
  }
  return accounts[userId];
}

export function saveUserAccount(userId: string, account: UserTradingAccount) {
  const accounts = getAllAccounts();
  accounts[userId] = account;
  saveAllAccounts(accounts);

  // Sync to registry
  const users = getRegisteredUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx >= 0) {
    users[idx].liveBalance = account.liveBalance;
    users[idx].demoBalance = account.demoBalance;
    users[idx].totalTrades = account.trades.length;
    if (typeof window !== 'undefined') {
      localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(users));
    }
  }
}

// ---- Users Registry (admin view) ----
export function getRegisteredUsers(): RegisteredUser[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(USERS_REGISTRY_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function registerUserInRegistry(user: {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  isDemo: boolean;
  createdAt: string;
}) {
  if (typeof window === 'undefined') return;
  const users = getRegisteredUsers();
  const existing = users.findIndex(u => u.email === user.email || u.id === user.id);

  const account = getUserAccount(user.id);

  const entry: RegisteredUser = {
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
    createdAt: user.createdAt,
    isDemo: user.isDemo,
    liveBalance: account.liveBalance,
    demoBalance: account.demoBalance,
    totalTrades: account.trades.length,
    tradeControl: 'auto',
  };

  if (existing >= 0) {
    entry.tradeControl = users[existing].tradeControl;
    users[existing] = entry;
  } else {
    users.push(entry);
  }

  localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(users));
}

export function updateUserBalance(userId: string, field: 'liveBalance' | 'demoBalance', amount: number) {
  if (typeof window === 'undefined') return;

  // Update the per-user trading account
  const account = getUserAccount(userId);
  if (field === 'liveBalance') {
    account.liveBalance = Math.max(0, account.liveBalance + amount);
  } else {
    account.demoBalance = Math.max(0, account.demoBalance + amount);
  }
  saveUserAccount(userId, account);

  // Broadcast the change so user's tab picks it up
  broadcastUpdate('balance_changed', { userId, field, liveBalance: account.liveBalance, demoBalance: account.demoBalance });
}

export function setUserBalance(userId: string, field: 'liveBalance' | 'demoBalance', value: number) {
  if (typeof window === 'undefined') return;

  const account = getUserAccount(userId);
  if (field === 'liveBalance') {
    account.liveBalance = Math.max(0, value);
  } else {
    account.demoBalance = Math.max(0, value);
  }
  saveUserAccount(userId, account);

  broadcastUpdate('balance_changed', { userId, field, liveBalance: account.liveBalance, demoBalance: account.demoBalance });
}

export function syncRegistryFromAccount(userId: string) {
  if (typeof window === 'undefined') return;
  const account = getUserAccount(userId);
  const users = getRegisteredUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx >= 0) {
    users[idx].liveBalance = account.liveBalance;
    users[idx].demoBalance = account.demoBalance;
    users[idx].totalTrades = account.trades.length;
    localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(users));
  }
}

// ---- Trade Control ----
export function setTradeControl(userId: string, control: 'auto' | 'win' | 'lose') {
  if (typeof window === 'undefined') return;
  const users = getRegisteredUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx >= 0) {
    users[idx].tradeControl = control;
    localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(users));
  }
  const controls = getTradeControls();
  controls[userId] = control;
  localStorage.setItem(TRADE_CONTROL_KEY, JSON.stringify(controls));

  broadcastUpdate('trade_control_changed', { userId, control });
}

export function getTradeControls(): Record<string, 'auto' | 'win' | 'lose'> {
  if (typeof window === 'undefined') return {};
  const raw = localStorage.getItem(TRADE_CONTROL_KEY);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function getTradeControlForUser(userId: string): 'auto' | 'win' | 'lose' {
  const controls = getTradeControls();
  return controls[userId] || 'auto';
}

// ---- Chat Threads ----
export function getChatThreads(): ChatThread[] {
  if (typeof window === 'undefined') return [];
  const raw = localStorage.getItem(CHAT_THREADS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function getChatThread(userId: string): ChatThread | null {
  const threads = getChatThreads();
  return threads.find(t => t.userId === userId) || null;
}

export function addUserMessage(userId: string, userName: string, userEmail: string, content: string, imageUrl?: string): ChatMessage {
  const threads = getChatThreads();
  let thread = threads.find(t => t.userId === userId);

  const message: ChatMessage = {
    id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    role: 'user',
    content,
    imageUrl,
    timestamp: new Date().toISOString(),
    read: false,
  };

  const displayContent = imageUrl && !content ? '📷 Image' : content;

  if (!thread) {
    thread = {
      userId,
      userName,
      userEmail,
      messages: [message],
      unreadCount: 1,
      lastMessage: displayContent,
      lastTimestamp: message.timestamp,
    };
    threads.push(thread);
  } else {
    thread.messages.push(message);
    thread.unreadCount += 1;
    thread.lastMessage = displayContent;
    thread.lastTimestamp = message.timestamp;
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(CHAT_THREADS_KEY, JSON.stringify(threads));
  }

  broadcastUpdate('chat_message', { userId, role: 'user' });
  return message;
}

export function addAdminReply(userId: string, content: string): ChatMessage {
  const threads = getChatThreads();
  const thread = threads.find(t => t.userId === userId);

  const message: ChatMessage = {
    id: `admin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId,
    role: 'admin',
    content,
    timestamp: new Date().toISOString(),
    read: false,
  };

  if (thread) {
    thread.messages.push(message);
    thread.lastMessage = content;
    thread.lastTimestamp = message.timestamp;
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(CHAT_THREADS_KEY, JSON.stringify(threads));
  }

  broadcastUpdate('chat_message', { userId, role: 'admin' });
  return message;
}

export function markThreadAsRead(userId: string) {
  const threads = getChatThreads();
  const thread = threads.find(t => t.userId === userId);
  if (thread) {
    thread.unreadCount = 0;
    thread.messages.forEach(m => {
      if (m.role === 'user') m.read = true;
    });
    if (typeof window !== 'undefined') {
      localStorage.setItem(CHAT_THREADS_KEY, JSON.stringify(threads));
    }
  }
}

export function getUserUnreadAdminMessages(userId: string): ChatMessage[] {
  const thread = getChatThread(userId);
  if (!thread) return [];
  return thread.messages.filter(m => m.role === 'admin' && !m.read);
}

export function markUserAdminMessagesAsRead(userId: string) {
  const threads = getChatThreads();
  const thread = threads.find(t => t.userId === userId);
  if (thread) {
    thread.messages.forEach(m => {
      if (m.role === 'admin') m.read = true;
    });
    if (typeof window !== 'undefined') {
      localStorage.setItem(CHAT_THREADS_KEY, JSON.stringify(threads));
    }
  }
}

export function getTotalUnreadCount(): number {
  const threads = getChatThreads();
  return threads.reduce((sum, t) => sum + t.unreadCount, 0);
}

// ---- Initialize demo user as first user ----
const DEMO_USER_ID = 'demo-user-001';
const DEMO_EMAIL = 'demo@bittrading.com';
const DEMO_PASSWORD = 'demo1234';

// Initialize admin session invalidation on app load
if (typeof window !== 'undefined') {
  // Set initial password version if not already set
  if (!localStorage.getItem(ADMIN_PASSWORD_VERSION_KEY)) {
    localStorage.setItem(ADMIN_PASSWORD_VERSION_KEY, CURRENT_PASSWORD_VERSION);
    // Clear any existing old sessions on first load with new password
    localStorage.removeItem(ADMIN_AUTH_KEY);
  }
}

export function ensureDemoUserInRegistry() {
  if (typeof window === 'undefined') return;

  // Ensure demo user exists in credential DB
  const usersDB = getUsersDB();
  if (!usersDB.find(u => u.email === DEMO_EMAIL)) {
    const demoCredential: UserCredential = {
      id: DEMO_USER_ID,
      firstName: 'Demo',
      lastName: 'User',
      email: DEMO_EMAIL,
      phone: '+1 000 000 0000',
      loginPassword: DEMO_PASSWORD,
      fundsPassword: '000000',
      isDemo: true,
      createdAt: '2026-01-01T00:00:00.000Z', // Early date so it's "first"
    };
    usersDB.unshift(demoCredential); // Add as first
    saveUsersDB(usersDB);
  }

  // Ensure demo user in registry
  const users = getRegisteredUsers();
  if (!users.find(u => u.id === DEMO_USER_ID || u.email === DEMO_EMAIL)) {
    registerUserInRegistry({
      id: DEMO_USER_ID,
      firstName: 'Demo',
      lastName: 'User',
      email: DEMO_EMAIL,
      phone: '+1 000 000 0000',
      isDemo: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    });
  }

  // Ensure demo user has a trading account
  createUserAccount(DEMO_USER_ID);
}

export { DEMO_USER_ID, DEMO_EMAIL, DEMO_PASSWORD };
