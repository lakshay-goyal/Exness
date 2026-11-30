import type { SecureStoreModule } from '@repo/shared-contracts/mobile-trading-client/features/auth/services/auth-storage';
declare const require: (moduleName: string) => unknown;

import { logAuthEvent } from './auth-logger';

const memoryStore = new Map<string, string>();

let secureStore: SecureStoreModule | null | undefined;
let didLogSecureStoreFallback = false;

function getSecureStore() {
  if (secureStore !== undefined) {
    return secureStore;
  }

  try {
    secureStore = require('expo-secure-store') as SecureStoreModule;
  } catch {
    secureStore = null;
    if (!didLogSecureStoreFallback) {
      logAuthEvent(
        'secure_store_unavailable',
        {
          storageFallback: typeof window === 'undefined' ? 'memory_only' : 'web_or_memory',
          rebuildRequired:
            typeof window === 'undefined' ? 'expo_secure_store_native_module_missing' : undefined,
        },
        'warn',
      );
      didLogSecureStoreFallback = true;
    }
  }

  return secureStore;
}

function getWebStorage() {
  // Native runtimes do not always provide browser storage.
  return (globalThis as { window?: { localStorage?: Storage } }).window?.localStorage;
}

function getWebStorageItem(key: string) {
  return getWebStorage()?.getItem(key) ?? null;
}

function setWebStorageItem(key: string, value: string) {
  const storage = getWebStorage();
  if (!storage) return false;
  storage.setItem(key, value);
  return true;
}

function deleteWebStorageItem(key: string) {
  const storage = getWebStorage();
  if (!storage) return false;
  storage.removeItem(key);
  return true;
}

export const authStorage = {
  getItem(key: string) {
    const store = getSecureStore();

    if (store?.getItem) {
      try {
        return store.getItem(key);
      } catch {
        logAuthEvent(
          'secure_store_get_failed',
          {
            key,
            storageFallback: 'web_or_memory',
          },
          'warn',
        );
        // Fall back below when the current dev client lacks the native module.
      }
    }

    return getWebStorageItem(key) ?? memoryStore.get(key) ?? null;
  },
  setItem(key: string, value: string) {
    const store = getSecureStore();

    if (store?.setItem) {
      try {
        store.setItem(key, value);
        return;
      } catch {
        logAuthEvent(
          'secure_store_set_failed',
          {
            key,
            storageFallback: 'web_or_memory',
          },
          'warn',
        );
        // Fall back below when the current dev client lacks the native module.
      }
    }

    if (!setWebStorageItem(key, value)) {
      memoryStore.set(key, value);
    }
  },
  deleteItem(key: string) {
    const store = getSecureStore();

    if (store?.deleteItem) {
      try {
        store.deleteItem(key);
        return;
      } catch {
        logAuthEvent(
          'secure_store_delete_failed',
          {
            key,
            storageFallback: 'web_or_memory',
          },
          'warn',
        );
        // Fall back below when the current dev client lacks the native module.
      }
    }

    if (!deleteWebStorageItem(key)) {
      memoryStore.delete(key);
    }
  },
};

export async function setStoredAuthItem(key: string, value: string) {
  const store = getSecureStore();

  if (store?.setItemAsync) {
    try {
      await store.setItemAsync(key, value);
      return;
    } catch {
      logAuthEvent(
        'secure_store_set_async_failed',
        {
          key,
          storageFallback: 'sync_or_memory',
        },
        'warn',
      );
      // Fall back to sync storage below.
    }
  }

  authStorage.setItem(key, value);
}

export async function getStoredAuthItem(key: string) {
  const store = getSecureStore();

  if (store?.getItemAsync) {
    try {
      return await store.getItemAsync(key);
    } catch {
      logAuthEvent(
        'secure_store_get_async_failed',
        {
          key,
          storageFallback: 'sync_or_memory',
        },
        'warn',
      );
      // Fall back to sync storage below.
    }
  }

  return authStorage.getItem(key);
}

export async function deleteStoredAuthItem(key: string) {
  const store = getSecureStore();

  if (store?.deleteItemAsync) {
    try {
      await store.deleteItemAsync(key);
      return;
    } catch {
      logAuthEvent(
        'secure_store_delete_async_failed',
        {
          key,
          storageFallback: 'sync_or_memory',
        },
        'warn',
      );
      // Fall back to sync storage below.
    }
  }

  authStorage.deleteItem(key);
}
