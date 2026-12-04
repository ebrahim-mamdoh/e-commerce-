"use client";
import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { CartLine } from "@/lib/types";

export const MAX_QTY_PER_LINE = 20;
export const MAX_COMPARE = 4;

type CartState = {
  lines: CartLine[];
  coupon: string | null;
  bundles: { slug: string; name: string }[];
  addBundle: (bundle: { slug: string; name: string }, lines: Omit<CartLine, "quantity">[]) => void;
  add: (line: Omit<CartLine, "quantity">, quantity?: number) => void;
  addMany: (lines: Omit<CartLine, "quantity">[]) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  setCoupon: (code: string | null) => void;
  clear: () => void;
};

const clampQty = (q: number, max: number) => Math.max(1, Math.min(q, Math.max(1, Math.min(max, MAX_QTY_PER_LINE))));

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      coupon: null,
      bundles: [],
      addBundle: (bundle, lines) => {
        get().addMany(lines);
        set((s) => ({ bundles: [...s.bundles.filter((b) => b.slug !== bundle.slug), bundle] }));
      },
      add: (line, quantity = 1) =>
        set((s) => {
          const existing = s.lines.find((l) => l.productId === line.productId);
          if (existing) {
            return {
              lines: s.lines.map((l) =>
                l.productId === line.productId ? { ...l, ...line, quantity: clampQty(l.quantity + quantity, line.maxQuantity) } : l,
              ),
            };
          }
          return { lines: [...s.lines, { ...line, quantity: clampQty(quantity, line.maxQuantity) }] };
        }),
      addMany: (lines) =>
        set((s) => {
          const next = [...s.lines];
          for (const line of lines) {
            const i = next.findIndex((l) => l.productId === line.productId);
            if (i >= 0) next[i] = { ...next[i], ...line, quantity: clampQty(next[i].quantity + 1, line.maxQuantity) };
            else next.push({ ...line, quantity: 1 });
          }
          return { lines: next };
        }),
      setQuantity: (productId, quantity) =>
        set((s) => ({
          lines: s.lines.map((l) => (l.productId === productId ? { ...l, quantity: clampQty(quantity, l.maxQuantity) } : l)),
        })),
      remove: (productId) => set((s) => ({ lines: s.lines.filter((l) => l.productId !== productId) })),
      setCoupon: (coupon) => set({ coupon }),
      clear: () => set({ lines: [], coupon: null, bundles: [] }),
    }),
    { name: "ashour-cart", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

export type SavedProduct = {
  productId: string;
  slug: string;
  name: string;
  brand: string | null;
  image: string | null;
  price: number;
  compareAt: number | null;
  categorySlug?: string | null;
};

type ListState = {
  items: SavedProduct[];
  toggle: (item: SavedProduct) => boolean;
  remove: (productId: string) => void;
  clear: () => void;
};

export const useWishlist = create<ListState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        const has = get().items.some((i) => i.productId === item.productId);
        set((s) => ({ items: has ? s.items.filter((i) => i.productId !== item.productId) : [item, ...s.items] }));
        return !has;
      },
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "ashour-wishlist", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

export const useCompare = create<ListState>()(
  persist(
    (set, get) => ({
      items: [],
      toggle: (item) => {
        const has = get().items.some((i) => i.productId === item.productId);
        if (has) {
          set((s) => ({ items: s.items.filter((i) => i.productId !== item.productId) }));
          return false;
        }
        set((s) => ({ items: [...s.items, item].slice(-MAX_COMPARE) }));
        return true;
      },
      remove: (productId) => set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    { name: "ashour-compare", version: 1, storage: createJSONStorage(() => localStorage) },
  ),
);

const subscribeNoop = () => () => {};
/** True only after hydration, so persisted counts never cause SSR mismatches. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

export function cartTotals(lines: CartLine[]) {
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const savings = lines.reduce((s, l) => s + (l.compareAt && l.compareAt > l.price ? (l.compareAt - l.price) * l.quantity : 0), 0);
  const count = lines.reduce((s, l) => s + l.quantity, 0);
  return { subtotal, savings, count };
}
