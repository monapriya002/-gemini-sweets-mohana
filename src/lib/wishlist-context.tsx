"use client";

import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import { useAuth } from "@/lib/auth-context";

interface WishlistItem {
  id: number;
  product_id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  category_name?: string;
  created_at: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  loading: boolean;
  isInWishlist: (productId: number) => boolean;
  toggleWishlist: (productId: number) => Promise<"added" | "removed" | "redirect" | "error">;
  removeFromWishlist: (productId: number) => Promise<void>;
  refreshWishlist: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType>({
  items: [],
  loading: false,
  isInWishlist: () => false,
  toggleWishlist: async () => "redirect",
  removeFromWishlist: async () => {},
  refreshWishlist: async () => {},
});

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(false);
  const { userData } = useAuth();

  const fetchWishlist = useCallback(async () => {
    if (!userData) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/wishlist");
      if (res.ok) {
        const data = await res.json();
        setItems(data.wishlist || []);
      }
    } catch (error) {
      console.error("Failed to fetch wishlist:", error);
    } finally {
      setLoading(false);
    }
  }, [userData]);

  useEffect(() => {
    fetchWishlist();
  }, [fetchWishlist]);

  const isInWishlist = useCallback(
    (productId: number) => items.some((item) => item.product_id === productId),
    [items]
  );

  const toggleWishlist = useCallback(
    async (productId: number): Promise<"added" | "removed" | "redirect" | "error"> => {
      if (!userData) {
        return "redirect";
      }

      try {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ product_id: productId }),
        });

        if (res.ok) {
          const data = await res.json();
          await fetchWishlist();
          return data.action;
        }

        // Log the actual error for debugging
        const errorData = await res.json().catch(() => ({}));
        console.error("Wishlist API error:", res.status, errorData);
        return "error";
      } catch (error) {
        console.error("Failed to toggle wishlist:", error);
        return "error";
      }
    },
    [userData, fetchWishlist]
  );

  const removeFromWishlist = useCallback(
    async (productId: number) => {
      try {
        await fetch(`/api/wishlist?product_id=${productId}`, { method: "DELETE" });
        setItems((prev) => prev.filter((item) => item.product_id !== productId));
      } catch (error) {
        console.error("Failed to remove from wishlist:", error);
      }
    },
    []
  );

  return (
    <WishlistContext.Provider
      value={{
        items,
        loading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        refreshWishlist: fetchWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export const useWishlist = () => useContext(WishlistContext);
