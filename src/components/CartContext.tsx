"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  priceFcfa: number;
  imageUrl?: string | null;
  quantity: number;
  selectedColor?: string;
  selectedFabric?: string;
  customizationNotes?: string;
}

export interface AddCartItemInput {
  productId: string;
  slug: string;
  name: string;
  priceFcfa: number;
  imageUrl?: string | null;
  quantity?: number;
  selectedColor?: string;
  selectedFabric?: string;
  customizationNotes?: string;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  hydrated: boolean;
  totalItems: number;
  subtotalFcfa: number;
  openCart: () => void;
  closeCart: () => void;
  addItem: (input: AddCartItemInput, openDrawer?: boolean) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "old_ameublement_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

function buildItemKey(input: AddCartItemInput): string {
  return [
    input.productId,
    input.selectedColor || "",
    input.selectedFabric || "",
    input.customizationNotes?.trim() || "",
  ].join("::");
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setItems(parsed);
        }
      }
    } catch {
      // Ignorer les données localStorage corrompues
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorer quota dépassé
    }
  }, [items, hydrated]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);

  const addItem = useCallback(
    (input: AddCartItemInput, openDrawer = true) => {
      const qty = Math.max(1, Math.min(50, input.quantity || 1));
      const key = buildItemKey(input);

      setItems((prev) => {
        const existingIndex = prev.findIndex((item) => item.key === key);
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex
              ? { ...item, quantity: Math.min(50, item.quantity + qty) }
              : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: input.productId,
            slug: input.slug,
            name: input.name,
            priceFcfa: input.priceFcfa,
            imageUrl: input.imageUrl,
            quantity: qty,
            selectedColor: input.selectedColor,
            selectedFabric: input.selectedFabric,
            customizationNotes: input.customizationNotes?.trim() || undefined,
          },
        ];
      });

      if (openDrawer) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    const clamped = Math.min(50, quantity);
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity: clamped } : item))
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalFcfa = useMemo(
    () => items.reduce((sum, item) => sum + item.priceFcfa * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      hydrated,
      totalItems,
      subtotalFcfa,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      isOpen,
      hydrated,
      totalItems,
      subtotalFcfa,
      openCart,
      closeCart,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart doit être utilisé à l'intérieur de CartProvider.");
  }
  return ctx;
}
