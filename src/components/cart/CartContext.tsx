'use client';

/**
 * CartContext — client-side cart state (React Context).
 *
 * State: items[], derived count and subtotal, and drawer open/close flag.
 * Items are persisted to localStorage ('timber-loom-cart'). Reads happen in
 * an effect after mount so server-rendered markup stays deterministic.
 */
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

import CartDrawer from '@/components/cart/CartDrawer';
import { formatINR } from '@/lib/format';
import type { CartItem } from '@/lib/types';
import { subscribeCustomerSessionEvents } from '@/lib/customer-session-events';

const STORAGE_KEY = 'timber-loom-cart';
const MAX_QUANTITY = 2_147_483_647;

function normalizeStoredItems(value: unknown): CartItem[] | null {
  if (!Array.isArray(value)) return null;
  const items = new Map<number, CartItem>();
  for (const entry of value) {
    if (!entry || typeof entry !== 'object') return null;
    const item = entry as Partial<CartItem>;
    if (!Number.isSafeInteger(item.productId) || (item.productId ?? 0) < 1 ||
        !Number.isSafeInteger(item.quantity) || (item.quantity ?? 0) < 1 ||
        typeof item.sku !== 'string' || typeof item.title !== 'string' ||
        typeof item.imageRef !== 'string' || typeof item.unitPrice !== 'number' ||
        !Number.isFinite(item.unitPrice) || item.unitPrice < 0) return null;

    const existing = items.get(item.productId!);
    items.set(item.productId!, {
      productId: item.productId!, slug: typeof item.slug === 'string' ? item.slug : undefined, sku: item.sku, title: item.title,
      imageRef: item.imageRef, unitPrice: item.unitPrice,
      quantity: Math.min((existing?.quantity ?? 0) + item.quantity!, MAX_QUANTITY),
    });
  }
  return [...items.values()];
}

function readStoredItems(): CartItem[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw === null ? [] : normalizeStoredItems(JSON.parse(raw) as unknown);
  } catch {
    return null;
  }
}

/** Minimal product fields needed to add an item to the cart. */
export interface CartSource {
  productId: number;
  slug: string;
  sku: string;
  title: string;
  imageRef: string;
  unitPrice: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  subtotalLabel: string;
  isHydrated: boolean;
  isOpen: boolean;
  addItem: (source: CartSource, quantity?: number) => void;
  removeItem: (productId: number) => void;
  setQuantity: (productId: number, quantity: number) => void;
  clearItems: () => void;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within a CartProvider');
  return ctx;
}

export default function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const hydrated = useRef(false);
  const hasUserChanges = useRef(false);

  // Restore persisted cart after mount (client only).
  useEffect(() => {
    if (hydrated.current) return;
    let alive = true;
    const clearAtAccountBoundary = () => {
      hasUserChanges.current = false;
      setItems([]);
      setIsOpen(false);
      try { window.localStorage.removeItem(STORAGE_KEY); } catch {}
    };
    let previousSignedIn: boolean | null = null;
    let refreshSequence = 0;
    const unsubscribe = subscribeCustomerSessionEvents(type => {
      // Preserve a guest cart through first sign-in, but never carry a cart
      // across logout or from one signed-in customer to another.
      if (type === 'logout' || previousSignedIn !== false) clearAtAccountBoundary();
      previousSignedIn = type === 'login';
      if (type === 'logout') setIsHydrated(true);
    });
    const loadForCurrentSession = async () => {
      const sequence = ++refreshSequence;
      try {
        const response = await fetch('/api/customer/me', { cache: 'no-store' });
        const result = await response.json() as { customer?: { id?: number } | null };
        if (!alive || sequence !== refreshSequence) return;
        const currentSignedIn = Boolean(result.customer);
        if (!hydrated.current) {
          previousSignedIn = currentSignedIn;
          if (!currentSignedIn) {
            const restored = readStoredItems();
            if (restored) setItems(restored);
          } else {
            // Older browser carts have no account owner marker, so they cannot
            // safely be attributed to the signed-in customer.
            clearAtAccountBoundary();
          }
          hydrated.current = true;
          setIsHydrated(true);
        } else {
          if (previousSignedIn && !currentSignedIn) clearAtAccountBoundary();
          else if (!currentSignedIn && previousSignedIn === null) {
            const restored = readStoredItems();
            if (restored) setItems(restored);
          }
          previousSignedIn = currentSignedIn;
        }
      } catch {
        if (!alive || sequence !== refreshSequence) return;
        if (!hydrated.current) {
          // Do not render an unscoped saved cart while the cookie owner is
          // unknown. A later session check restores it only for a guest.
          hydrated.current = true;
          setIsHydrated(true);
        }
      } finally {
        // State becomes available after either the session check or local fallback.
      }
    };
    void loadForCurrentSession();
    const timer = window.setInterval(() => { if (document.visibilityState === 'visible') void loadForCurrentSession(); }, 30_000);
    window.addEventListener('pageshow', loadForCurrentSession);
    document.addEventListener('visibilitychange', loadForCurrentSession);
    return () => { alive = false; unsubscribe(); window.clearInterval(timer); window.removeEventListener('pageshow', loadForCurrentSession); document.removeEventListener('visibilitychange', loadForCurrentSession); };
  }, []);

  // Don't let an initial empty state or failed read overwrite persisted data.
  // Save only after a deliberate list change.
  useEffect(() => {
    if (!isHydrated || !hasUserChanges.current) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Storage unavailable (private mode) — cart stays in memory.
    }
  }, [items, isHydrated]);

  const prepareForChange = useCallback(() => {
    if (!hydrated.current) {
      const restored = readStoredItems();
      if (restored) setItems(restored);
      hydrated.current = true;
      setIsHydrated(true);
    }
    hasUserChanges.current = true;
  }, []);

  const addItem = useCallback((source: CartSource, quantity = 1) => {
    prepareForChange();
    setItems(prev => {
      const existing = prev.find(i => i.productId === source.productId);
      if (existing) {
        return prev.map(i =>
          i.productId === source.productId
            ? { ...i, slug: source.slug, quantity: Math.min(i.quantity + quantity, MAX_QUANTITY) }
            : i
        );
      }
      return [...prev, { ...source, quantity }];
    });
  }, [prepareForChange]);

  const removeItem = useCallback((productId: number) => {
    prepareForChange();
    setItems(prev => prev.filter(i => i.productId !== productId));
  }, [prepareForChange]);

  const setQuantity = useCallback((productId: number, quantity: number) => {
    prepareForChange();
    if (!Number.isSafeInteger(quantity) || quantity < 1) return;
    setItems(prev => prev.map(i =>
      i.productId === productId ? { ...i, quantity: Math.min(quantity, MAX_QUANTITY) } : i
    ));
  }, [prepareForChange]);

  const clearItems = useCallback(() => {
    prepareForChange();
    setItems([]);
  }, [prepareForChange]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const { count, subtotal } = useMemo(() => {
    let c = 0;
    let s = 0;
    for (const i of items) {
      c += i.quantity;
      s += i.quantity * i.unitPrice;
    }
    return { count: c, subtotal: s };
  }, [items]);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      count,
      subtotal,
      subtotalLabel: formatINR(subtotal),
      isHydrated,
      isOpen,
      addItem,
      removeItem,
      setQuantity,
      clearItems,
      openCart,
      closeCart,
    }),
    [items, count, subtotal, isHydrated, isOpen, addItem, removeItem, setQuantity, clearItems, openCart, closeCart]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
      <CartDrawer />
    </CartContext.Provider>
  );
}
