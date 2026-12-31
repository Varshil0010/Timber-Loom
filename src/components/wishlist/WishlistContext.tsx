'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Product } from '@/lib/types';
import { announceCustomerSessionEvent, subscribeCustomerSessionEvents } from '@/lib/customer-session-events';

const STORAGE_KEY = 'timber-loom-wishlist';
export type WishlistProduct = Pick<Product, 'id' | 'sku' | 'slug' | 'title' | 'imageRef' | 'price' | 'salePrice'>;

interface WishlistContextValue {
  items: WishlistProduct[];
  count: number;
  isHydrated: boolean;
  isServerBacked: boolean;
  error: string;
  clearError: () => void;
  hasProduct: (productId: number) => boolean;
  toggleProduct: (product: Product) => Promise<boolean>;
  removeProduct: (productId: number) => Promise<boolean>;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

function normalizeItems(value: unknown): WishlistProduct[] | null {
  if (!Array.isArray(value)) return null;
  const byId = new Map<number, WishlistProduct>();
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') return null;
    const item = entry as Partial<WishlistProduct>;
    if (!Number.isSafeInteger(item.id) || (item.id ?? 0) < 1 ||
        typeof item.sku !== 'string' || typeof item.slug !== 'string' ||
        typeof item.title !== 'string' || typeof item.imageRef !== 'string' ||
        typeof item.price !== 'number' || !Number.isFinite(item.price) ||
        (item.salePrice !== null && (typeof item.salePrice !== 'number' || !Number.isFinite(item.salePrice)))) return null;
    byId.set(item.id!, {
      id: item.id!, sku: item.sku, slug: item.slug, title: item.title,
      imageRef: item.imageRef, price: item.price, salePrice: item.salePrice ?? null,
    });
  }
  return [...byId.values()];
}

function readStoredItems(): WishlistProduct[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === null ? [] : normalizeItems(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

export function useWishlist(): WishlistContextValue {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within a WishlistProvider');
  return context;
}

export default function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistProduct[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isServerBacked, setIsServerBacked] = useState(false);
  const [error, setError] = useState('');
  const hydrated = useRef(false);
  const hasUserChanges = useRef(false);
  const signedIn = useRef(false);
  const customerId = useRef<number | null>(null);
  const sessionWasChecked = useRef(false);
  const refreshSequence = useRef(0);
  const mutationQueue = useRef<Promise<void>>(Promise.resolve());
  const pendingGuestProductIds = useRef<number[]>([]);

  const clearForSessionEnd = useCallback(() => {
    signedIn.current = false;
    setIsServerBacked(false);
    setError('');
    customerId.current = null;
    sessionWasChecked.current = true;
    pendingGuestProductIds.current = [];
    hasUserChanges.current = false;
    setItems([]);
    setIsHydrated(true);
    try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
  }, []);

  const refreshRemoteWishlist = useCallback(async () => {
    const sequence = ++refreshSequence.current;
    try {
      const response = await fetch('/api/customer/me', { cache: 'no-store' });
      const result = await response.json() as { customer?: { id?: number } | null };
      if (sequence !== refreshSequence.current) return;
      const id = Number(result.customer?.id);
      if (!Number.isSafeInteger(id) || id < 1) {
        const hadSession = customerId.current !== null;
        signedIn.current = false;
        setIsServerBacked(false);
        customerId.current = null;
        sessionWasChecked.current = true;
        if (hadSession) {
          clearForSessionEnd();
          announceCustomerSessionEvent('logout');
        } else {
          const guestItems = readStoredItems();
          if (guestItems) setItems(guestItems);
        }
        setIsHydrated(true);
        return;
      }

      const previousCustomerId = customerId.current;
      const shouldMergeGuestItems = previousCustomerId === null && sessionWasChecked.current;
      const accountChanged = previousCustomerId !== id;
      if (accountChanged && previousCustomerId !== null) pendingGuestProductIds.current = [];
      signedIn.current = true;
      setIsServerBacked(true);
      customerId.current = id;
      sessionWasChecked.current = true;
      if (accountChanged) {
        hasUserChanges.current = false;
        setItems([]);
      }
      if (!shouldMergeGuestItems) {
        // Customer wishlists live only on the server. This also clears legacy
        // unscoped browser entries that could otherwise cross account boundaries.
        try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
      }

      const guestItems = shouldMergeGuestItems ? readStoredItems() ?? [] : [];
      if (guestItems.length) pendingGuestProductIds.current = guestItems.map(item => item.id);
      const mergeIds = pendingGuestProductIds.current;
      if (mergeIds.length) {
        const merged = await fetch('/api/customer/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'merge', productIds: mergeIds }) });
        if (sequence !== refreshSequence.current) return;
        const payload = await merged.json() as { items?: unknown };
        const normalized = normalizeItems(payload.items);
        if (merged.ok && normalized) {
          try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
          pendingGuestProductIds.current = [];
          setItems(normalized);
          hasUserChanges.current = false;
        }
      } else {
        const wishlistResponse = await fetch('/api/customer/wishlist', { cache: 'no-store' });
        if (sequence !== refreshSequence.current) return;
        const wishlist = await wishlistResponse.json() as { items?: unknown };
        const normalized = normalizeItems(wishlist.items);
        if (wishlistResponse.ok && normalized) { setItems(normalized); hasUserChanges.current = false; }
      }
      setIsHydrated(true);
    } catch {
      // Fail closed on account-owned state and avoid leaving the wishlist UI
      // in an endless loading state. Focus/interval refreshes retry the check.
      setIsHydrated(true);
    }
  }, [clearForSessionEnd]);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    void refreshRemoteWishlist();
    const unsubscribe = subscribeCustomerSessionEvents(type => {
      if (type === 'logout') clearForSessionEnd();
      else {
        // A login from a customer session must never turn the previous
        // customer's cached state into guest items for the new account.
        if (customerId.current !== null) {
          try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
        }
        hasUserChanges.current = false;
        setItems([]);
      }
      void refreshRemoteWishlist();
    });
    const onRefresh = () => { void refreshRemoteWishlist(); };
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') onRefresh(); }, 30_000);
    window.addEventListener('pageshow', onRefresh);
    document.addEventListener('visibilitychange', onRefresh);
    return () => { unsubscribe(); window.clearInterval(timer); window.removeEventListener('pageshow', onRefresh); document.removeEventListener('visibilitychange', onRefresh); };
  }, [clearForSessionEnd, refreshRemoteWishlist]);

  useEffect(() => {
    if (!isHydrated || signedIn.current || !hasUserChanges.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Keep the wishlist available in memory when browser storage is unavailable.
    }
  }, [items, isHydrated]);

  const prepareForChange = useCallback(() => {
    if (!hydrated.current) {
      const stored = readStoredItems();
      if (stored) setItems(stored);
      hydrated.current = true;
      setIsHydrated(true);
    }
    hasUserChanges.current = true;
  }, []);

  const toggleProduct = useCallback((product: Product) => {
    setError('');
    prepareForChange();
    if (signedIn.current) {
      const requestSequence = refreshSequence.current;
      // Send an idempotent desired state, not a server-side toggle. Repeated
      // clicks or requests from another tab therefore cannot undo a save or
      // create a duplicate row.
      const action = items.some(item => item.id === product.id) ? 'remove' : 'save';
      const operation = mutationQueue.current.then(async () => {
        if (requestSequence !== refreshSequence.current || !signedIn.current) return false;
        try {
          const response = await fetch('/api/customer/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action, productId: product.id }) });
          const data = await response.json() as { items?: unknown; error?: string };
          if (requestSequence !== refreshSequence.current || !signedIn.current) return false;
          const normalized = normalizeItems(data.items);
          if (!response.ok || !normalized) { setError(data.error ?? 'Your wishlist could not be updated. Please try again.'); return false; }
          setItems(normalized);
          return true;
        } catch {
          if (requestSequence === refreshSequence.current) setError('Your wishlist could not be updated. Please try again.');
          return false;
        }
      });
      mutationQueue.current = operation.then(() => {});
      return operation;
    }
    setItems(previous => {
      if (previous.some(item => item.id === product.id)) return previous.filter(item => item.id !== product.id);
      const { id, sku, slug, title, imageRef, price, salePrice } = product;
      return [...previous, { id, sku, slug, title, imageRef, price, salePrice }];
    });
    return Promise.resolve(true);
  }, [items, prepareForChange]);

  const removeProduct = useCallback((productId: number) => {
    setError('');
    prepareForChange();
    if (signedIn.current) {
      const requestSequence = refreshSequence.current;
      const operation = mutationQueue.current.then(async () => {
        if (requestSequence !== refreshSequence.current || !signedIn.current) return false;
        try {
          const response = await fetch('/api/customer/wishlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'remove', productId }) });
          const data = await response.json() as { items?: unknown; error?: string };
          if (requestSequence !== refreshSequence.current || !signedIn.current) return false;
          const normalized = normalizeItems(data.items);
          if (!response.ok || !normalized) { setError(data.error ?? 'The item could not be removed. Please try again.'); return false; }
          setItems(normalized);
          return true;
        } catch {
          if (requestSequence === refreshSequence.current) setError('The item could not be removed. Please try again.');
          return false;
        }
      });
      mutationQueue.current = operation.then(() => {});
      return operation;
    }
    setItems(previous => previous.filter(item => item.id !== productId));
    return Promise.resolve(true);
  }, [prepareForChange]);

  const clearError = useCallback(() => setError(''), []);

  const savedIds = useMemo(() => new Set(items.map(item => item.id)), [items]);
  const value = useMemo<WishlistContextValue>(() => ({
    items,
    count: items.length,
    isHydrated,
    isServerBacked,
    error,
    clearError,
    hasProduct: productId => savedIds.has(productId),
    toggleProduct,
    removeProduct,
  }), [items, isHydrated, isServerBacked, error, clearError, savedIds, toggleProduct, removeProduct]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}
