"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from "react";
import { useAuth } from "@/lib/auth-context";

export interface CartItem {
  id: number;
  name: string;
  price: number;
  image_url: string;
  quantity: number;
}

interface CartContextType {
  items: CartItem[];
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (id: number) => void;
  updateQuantity: (id: number, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  totalPrice: number;
  loading: boolean;
}

const CartContext = createContext<CartContextType>({
  items: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQuantity: () => {},
  clearCart: () => {},
  totalItems: 0,
  totalPrice: 0,
  loading: false,
});

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { userData } = useAuth();
  const prevUserRef = useRef<string | null>(null);
  const initializedRef = useRef(false);

  // Load cart from localStorage on mount (for guest users)
  useEffect(() => {
    if (!initializedRef.current) {
      const saved = localStorage.getItem("gemini-cart");
      if (saved) {
        try {
          setItems(JSON.parse(saved));
        } catch {
          localStorage.removeItem("gemini-cart");
        }
      }
      initializedRef.current = true;
    }
  }, []);

  // Sync cart when user logs in/out
  useEffect(() => {
    const currentUser = userData?.uid || null;

    if (currentUser && prevUserRef.current !== currentUser) {
      // User just logged in — sync localStorage cart to DB, then load DB cart
      const syncAndLoad = async () => {
        setLoading(true);
        try {
          // Sync localStorage items to DB
          const localItems = JSON.parse(localStorage.getItem("gemini-cart") || "[]");
          if (localItems.length > 0) {
            await fetch("/api/cart", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ items: localItems }),
            });
            localStorage.removeItem("gemini-cart");
          }

          // Load cart from DB
          const res = await fetch("/api/cart");
          if (res.ok) {
            const data = await res.json();
            setItems(data.items || []);
          }
        } catch (error) {
          console.error("Failed to sync cart:", error);
        } finally {
          setLoading(false);
        }
      };
      syncAndLoad();
    } else if (!currentUser && prevUserRef.current) {
      // User logged out — load from localStorage
      const saved = localStorage.getItem("gemini-cart");
      if (saved) {
        try {
          setItems(JSON.parse(saved));
        } catch {
          setItems([]);
        }
      } else {
        setItems([]);
      }
    }

    prevUserRef.current = currentUser;
  }, [userData]);

  // Save cart to localStorage when not logged in
  useEffect(() => {
    if (!userData && initializedRef.current) {
      localStorage.setItem("gemini-cart", JSON.stringify(items));
    }
  }, [items, userData]);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.id === item.id);
        if (existing) {
          return prev.map((i) =>
            i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i
          );
        }
        return [...prev, { ...item, quantity }];
      });

      // If logged in, also update DB
      if (userData) {
        fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: item.id, quantity }),
        }).catch(console.error);
      }
    },
    [userData]
  );

  const removeFromCart = useCallback(
    (id: number) => {
      setItems((prev) => prev.filter((i) => i.id !== id));

      if (userData) {
        fetch(`/api/cart?product_id=${id}`, { method: "DELETE" }).catch(console.error);
      }
    },
    [userData]
  );

  const updateQuantity = useCallback(
    (id: number, quantity: number) => {
      if (quantity <= 0) {
        setItems((prev) => prev.filter((i) => i.id !== id));
        if (userData) {
          fetch(`/api/cart?product_id=${id}`, { method: "DELETE" }).catch(console.error);
        }
      } else {
        setItems((prev) => prev.map((i) => (i.id === id ? { ...i, quantity } : i)));
        if (userData) {
          fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ product_id: id, quantity }),
          }).catch(console.error);
        }
      }
    },
    [userData]
  );

  const clearCart = useCallback(() => {
    setItems([]);
    localStorage.removeItem("gemini-cart");

    if (userData) {
      fetch("/api/cart?clear=true", { method: "DELETE" }).catch(console.error);
    }
  }, [userData]);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addToCart, removeFromCart, updateQuantity, clearCart, totalItems, totalPrice, loading }}
    >
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);
