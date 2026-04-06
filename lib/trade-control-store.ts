// Trade control store - persists trade modes to a JSON file in the app
// Falls back to in-memory cache if file system fails (for Vercel serverless)

import fs from 'fs';
import path from 'path';

const STORE_FILE = path.join(process.cwd(), '.trade-control-store.json');

let memoryCache: { [userId: string]: 'auto' | 'win' | 'lose' } = {};

interface TradeControlStore {
  [userId: string]: 'auto' | 'win' | 'lose';
}

function initializeStore() {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      fs.writeFileSync(STORE_FILE, JSON.stringify({}, null, 2));
    } else {
      try {
        const content = fs.readFileSync(STORE_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        Object.assign(memoryCache, parsed);
      } catch {
        // Sync failed — in-memory cache will be used
      }
    }
  } catch {
    // File init failed — in-memory cache will be used
  }
}

export function readTradeControlStore(): TradeControlStore {
  try {
    if (!fs.existsSync(STORE_FILE)) {
      initializeStore();
    }
    const content = fs.readFileSync(STORE_FILE, 'utf-8');
    const parsed = JSON.parse(content);
    Object.assign(memoryCache, parsed);
    return parsed;
  } catch {
    return memoryCache;
  }
}

export function writeTradeControlStore(store: TradeControlStore) {
  try {
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2));
    Object.assign(memoryCache, store);
  } catch {
    Object.assign(memoryCache, store);
  }
}

export function getTradeMode(userId: string): 'auto' | 'win' | 'lose' {
  if (memoryCache[userId]) {
    return memoryCache[userId];
  }

  try {
    const store = readTradeControlStore();
    if (store[userId]) {
      return store[userId];
    }
  } catch {
    // Fall through to default
  }

  return 'auto';
}

export function setTradeMode(userId: string, mode: 'auto' | 'win' | 'lose') {
  memoryCache[userId] = mode;

  try {
    const store = readTradeControlStore();
    store[userId] = mode;
    writeTradeControlStore(store);
  } catch {
    // Mode saved in memory cache, will persist on next successful write
  }
}

export function getAllTradeModes(): TradeControlStore {
  try {
    const fileStore = readTradeControlStore();
    return { ...memoryCache, ...fileStore };
  } catch {
    return memoryCache;
  }
}

export function clearAllTradeModes() {
  memoryCache = {};
  try {
    writeTradeControlStore({});
  } catch {
    // Memory cache already cleared
  }
}

initializeStore();
