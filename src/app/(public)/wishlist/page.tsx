"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Heart, ShoppingCart, Trash2, Zap, ArrowLeft } from "lucide-react";
import { useWishlist } from "@/lib/wishlist-context";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function WishlistPage() {
  const { items, loading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();
  const { userData } = useAuth();
  const router = useRouter();

  const handleMoveToCart = (item: typeof items[0]) => {
    addToCart({
      id: item.product_id,
      name: item.name,
      price: Number(item.price),
      image_url: item.image_url,
    });
    removeFromWishlist(item.product_id);
    toast.success(`${item.name} moved to cart!`);
  };

  const handleBuyNow = (item: typeof items[0]) => {
    if (!userData) {
      router.push("/login");
      return;
    }
    router.push(`/checkout?type=buy-now&id=${item.product_id}&qty=1`);
  };

  const handleRemove = async (item: typeof items[0]) => {
    await removeFromWishlist(item.product_id);
    toast.success("Removed from Wishlist");
  };

  if (!userData) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
          <Heart className="mx-auto h-24 w-24 text-muted-foreground/50" />
          <h2 className="mt-6 text-2xl font-bold">Please log in to view your wishlist</h2>
          <p className="mt-2 text-muted-foreground">Sign in to save and manage your favorite sweets!</p>
          <Link href="/login">
            <Button className="mt-6 gap-2 bg-candy-green hover:bg-candy-green/90">
              Login
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="mb-8 text-3xl font-bold text-candy-green">My Wishlist</h1>
        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <Skeleton className="aspect-square rounded-xl" />
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}>
          <Heart className="mx-auto h-24 w-24 text-muted-foreground/50" />
          <h2 className="mt-6 text-2xl font-bold">Your Wishlist is Empty</h2>
          <p className="mt-2 text-muted-foreground">Save your favorite sweets to buy them later!</p>
          <Link href="/shop">
            <Button className="mt-6 gap-2 bg-candy-green hover:bg-candy-green/90">
              <ArrowLeft className="h-4 w-4" /> Browse Sweets
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/30 to-white">
      <div className="container mx-auto px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 flex items-center justify-between"
        >
          <h1 className="text-3xl font-bold text-candy-green">
            My Wishlist ({items.length} {items.length === 1 ? "item" : "items"})
          </h1>
          <Link href="/shop">
            <Button variant="outline" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> Continue Shopping
            </Button>
          </Link>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => (
            <motion.div
              key={item.product_id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card className="group overflow-hidden border-2 border-transparent hover:border-candy-green/30 transition-all duration-300 h-full">
                <Link href={`/shop/${item.product_id}`}>
                  <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-green-50 to-yellow-50">
                    {item.image_url ? (
                      <Image
                        src={item.image_url}
                        alt={item.name}
                        fill
                        className="object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <span className="text-6xl">🍬</span>
                      </div>
                    )}
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleRemove(item);
                      }}
                      className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-sm transition-all hover:bg-red-50 hover:scale-110"
                    >
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                    {item.stock <= 0 && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                        <span className="rounded-full bg-red-500 px-3 py-1 text-sm font-bold text-white">Out of Stock</span>
                      </div>
                    )}
                  </div>
                </Link>
                <CardContent className="p-4 space-y-2">
                  <Link href={`/shop/${item.product_id}`}>
                    <h3 className="font-semibold text-lg line-clamp-1 hover:text-candy-green transition-colors">
                      {item.name}
                    </h3>
                  </Link>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {item.description || "Delicious traditional sweet"}
                  </p>
                  <p className="text-xl font-bold text-candy-green">
                    ₹{Number(item.price).toFixed(2)}
                  </p>
                  <div className="flex items-center gap-2 pt-1">
                    <Button
                      size="sm"
                      onClick={() => handleMoveToCart(item)}
                      disabled={item.stock <= 0}
                      className="flex-1 gap-1 bg-candy-green hover:bg-candy-green/90"
                    >
                      <ShoppingCart className="h-4 w-4" />
                      Move to Cart
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleBuyNow(item)}
                      disabled={item.stock <= 0}
                      variant="outline"
                      className="gap-1 border-amber-500 text-amber-600 hover:bg-amber-50"
                    >
                      <Zap className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
