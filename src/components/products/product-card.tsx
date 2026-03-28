"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Heart, Zap } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  category_name?: string;
}

export function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { userData } = useAuth();
  const router = useRouter();
  const wishlisted = isInWishlist(product.id);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      image_url: product.image_url,
    });
    toast.success(`${product.name} added to cart!`);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userData) {
      router.push("/login");
      return;
    }
    const result = await toggleWishlist(product.id);
    if (result === "added") {
      toast.success("Added to Wishlist ❤️");
    } else if (result === "removed") {
      toast.success("Removed from Wishlist");
    } else if (result === "error") {
      toast.error("Failed to update wishlist. Please try again.");
    }
  };

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!userData) {
      router.push("/login");
      return;
    }
    router.push(`/checkout?type=buy-now&id=${product.id}&qty=1`);
  };

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Link href={`/shop/${product.id}`}>
        <Card className="group overflow-hidden border-2 border-transparent hover:border-candy-green/30 transition-all duration-300 h-full">
          <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-green-50 to-yellow-50">
            {product.image_url && /^https?:\/\//i.test(product.image_url.trim()) ? (
              <Image
                src={product.image_url.trim()}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-300 group-hover:scale-110"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="text-6xl">🍬</span>
              </div>
            )}
            {product.category_name && (
              <Badge className="absolute left-2 top-2 bg-candy-green text-white">
                {product.category_name}
              </Badge>
            )}
            {/* Wishlist Heart */}
            <button
              onClick={handleWishlist}
              className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 backdrop-blur-sm shadow-sm transition-all hover:bg-white hover:scale-110"
            >
              <Heart
                className={`h-5 w-5 transition-colors ${
                  wishlisted ? "fill-red-500 text-red-500" : "text-gray-400"
                }`}
              />
            </button>
            {product.stock <= 0 && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Badge variant="destructive" className="text-lg">Out of Stock</Badge>
              </div>
            )}
          </div>
          <CardContent className="p-4 space-y-2">
            <h3 className="font-semibold text-lg line-clamp-1">{product.name}</h3>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {product.description || "Delicious traditional sweet"}
            </p>
            <div className="pt-2">
              <span className="text-xl font-bold text-candy-green">
                ₹{Number(product.price).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <Button
                size="sm"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="flex-1 gap-1 bg-candy-green hover:bg-candy-green/90"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </Button>
              <Button
                size="sm"
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                variant="outline"
                className="gap-1 border-amber-500 text-amber-600 hover:bg-amber-50 hover:text-amber-700"
              >
                <Zap className="h-4 w-4" />
                Buy Now
              </Button>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}
