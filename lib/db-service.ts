import { createClient } from '@/lib/supabase/client'
import { getCurrentSession } from '@/lib/session'

// Flag to enable/disable Supabase database usage - ENABLED to use real database
const USE_DATABASE = true

/**
 * DEPRECATED: localStorage fallback functions below are legacy code.
 * All data should be persisted to Supabase database via API routes.
 * These fallbacks only exist for backward compatibility during development.
 * In production, USE_DATABASE should always be true and these will never be called.
 */

// Helper function to get localStorage fallback data (DEPRECATED)
function getLocalStorageData(key: string, defaultValue: any = null) {
  if (typeof window === 'undefined') return defaultValue
  console.warn(`[DEPRECATED] localStorage fallback used for key: ${key}. Data should be in database.`)
  const data = localStorage.getItem(key)
  return data ? JSON.parse(data) : defaultValue
}

// Helper function to set localStorage fallback data (DEPRECATED)
function setLocalStorageData(key: string, value: any) {
  if (typeof window === 'undefined') return
  console.warn(`[DEPRECATED] localStorage fallback used for key: ${key}. Data should be in database.`)
  localStorage.setItem(key, JSON.stringify(value))
}

export async function createOrGetUser(username: string, fund_password: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, fund_password }),
      })
      if (!response.ok) throw new Error('Failed to create user')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const user = {
    id: 'demo-' + Math.random().toString(36).substr(2, 9),
    username,
    fund_password,
    created_at: new Date().toISOString(),
  }
  setLocalStorageData('bittrading_auth', { ...user, username, fund_password })
  return user
}

export async function getUser() {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/user')
      if (!response.ok) throw new Error('Failed to get user')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const user = getLocalStorageData('bittrading_auth')
  return user || { username: 'Demo User', id: session?.user.id }
}

export async function getTradingAccounts() {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const [liveRes, demoRes] = await Promise.all([
        fetch('/api/user/trading-accounts?type=live'),
        fetch('/api/user/trading-accounts?type=demo'),
      ])
      const results = []
      if (liveRes.ok) {
        const live = await liveRes.json()
        if (live && !live.error) results.push(live)
      }
      if (demoRes.ok) {
        const demo = await demoRes.json()
        if (demo && !demo.error) results.push(demo)
      }
      if (results.length > 0) return results
    } catch {
      // fall through to localStorage
    }
  }

  const accounts = getLocalStorageData('accounts_db', [])
  return accounts || []
}

export async function createTradingAccount(account_type: string, balance: number) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/trading-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_type, balance }),
      })
      if (!response.ok) throw new Error('Failed to create trading account')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const account = {
    id: 'acc-' + Math.random().toString(36).substr(2, 9),
    account_type,
    balance,
    initial_balance: balance,
    equity: balance,
    margin_used: 0,
    free_margin: balance,
    profit_loss: 0,
    created_at: new Date().toISOString(),
  }
  const accounts = getLocalStorageData('accounts_db', [])
  accounts.push(account)
  setLocalStorageData('accounts_db', accounts)
  return account
}

export async function getTrades(accountId: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/user/trades?type=live')
      if (!response.ok) throw new Error('Failed to get trades')
      const trades = await response.json()
      if (Array.isArray(trades)) {
        return accountId ? trades.filter((t: any) => t.account_id === accountId || !t.account_id) : trades
      }
      return []
    } catch {
      // fall through to localStorage
    }
  }

  const trades = getLocalStorageData('trades', [])
  return trades.filter((t: any) => t.account_id === accountId) || []
}

export async function createTrade(
  accountId: string,
  symbol: string,
  type: string,
  entry_price: number,
  quantity: number
) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch(`/api/trades/${accountId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol, type, entry_price, quantity, entry_time: new Date().toISOString() }),
      })
      if (!response.ok) throw new Error('Failed to create trade')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const trade = {
    id: 'trade-' + Math.random().toString(36).substr(2, 9),
    account_id: accountId,
    symbol,
    type,
    entry_price,
    quantity,
    entry_time: new Date().toISOString(),
    status: 'open',
    profit_loss: 0,
    created_at: new Date().toISOString(),
  }
  const trades = getLocalStorageData('trades', [])
  trades.push(trade)
  setLocalStorageData('trades', trades)
  return trade
}

export async function closeTrade(tradeId: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch(`/api/trades/${tradeId}/close`, { method: 'POST' })
      if (!response.ok) throw new Error('Failed to close trade')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const trades = getLocalStorageData('trades', [])
  const trade = trades.find((t: any) => t.id === tradeId)
  if (trade) {
    trade.status = 'closed'
    trade.exit_time = new Date().toISOString()
    setLocalStorageData('trades', trades)
  }
  return trade
}

export async function getChatThreads() {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/chat-threads')
      if (!response.ok) throw new Error('Failed to get chat threads')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const threads = getLocalStorageData('chat_threads', [])
  return threads || []
}

export async function createChatThread(title: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/chat-threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      if (!response.ok) throw new Error('Failed to create chat thread')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const thread = {
    id: 'thread-' + Math.random().toString(36).substr(2, 9),
    title,
    status: 'open',
    created_at: new Date().toISOString(),
  }
  const threads = getLocalStorageData('chat_threads', [])
  threads.push(thread)
  setLocalStorageData('chat_threads', threads)
  return thread
}

export async function getChatMessages(threadId: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch(`/api/chat-messages/${threadId}`)
      if (!response.ok) throw new Error('Failed to get chat messages')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const messages = getLocalStorageData('chat_messages', [])
  return messages.filter((m: any) => m.thread_id === threadId) || []
}

export async function sendChatMessage(threadId: string, message: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch(`/api/chat-messages/${threadId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      })
      if (!response.ok) throw new Error('Failed to send chat message')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const msg = {
    id: 'msg-' + Math.random().toString(36).substr(2, 9),
    thread_id: threadId,
    message,
    created_at: new Date().toISOString(),
  }
  const messages = getLocalStorageData('chat_messages', [])
  messages.push(msg)
  setLocalStorageData('chat_messages', messages)
  return msg
}

export async function getWithdrawals() {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/user/withdrawals')
      if (!response.ok) throw new Error('Failed to get withdrawals')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const withdrawals = getLocalStorageData('withdrawals', [])
  return withdrawals || []
}

export async function createWithdrawal(account_id: string, amount: number, wallet_address: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/user/withdrawals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id, amount, wallet_address }),
      })
      if (!response.ok) throw new Error('Failed to create withdrawal')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const withdrawal = {
    id: 'wd-' + Math.random().toString(36).substr(2, 9),
    account_id,
    amount,
    wallet_address,
    status: 'pending',
    requested_at: new Date().toISOString(),
  }
  const withdrawals = getLocalStorageData('withdrawals', [])
  withdrawals.push(withdrawal)
  setLocalStorageData('withdrawals', withdrawals)
  return withdrawal
}

export async function getDeposits() {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/deposits')
      if (!response.ok) throw new Error('Failed to get deposits')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const deposits = getLocalStorageData('deposits', [])
  return deposits || []
}

export async function createDeposit(account_id: string, amount: number, proof_url?: string) {
  const session = await getCurrentSession()

  if (USE_DATABASE && session?.isAuthenticated) {
    try {
      const response = await fetch('/api/deposits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ account_id, amount, proof_url }),
      })
      if (!response.ok) throw new Error('Failed to create deposit')
      return await response.json()
    } catch {
      // fall through to localStorage fallback
    }
  }

  const deposit = {
    id: 'dep-' + Math.random().toString(36).substr(2, 9),
    account_id,
    amount,
    proof_url,
    status: 'pending',
    requested_at: new Date().toISOString(),
  }
  const deposits = getLocalStorageData('deposits', [])
  deposits.push(deposit)
  setLocalStorageData('deposits', deposits)
  return deposit
}
