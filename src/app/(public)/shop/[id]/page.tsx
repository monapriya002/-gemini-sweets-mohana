"use client";

import { useEffect, useState, use } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { ShoppingCart, Minus, Plus, ArrowLeft, Package, Heart, Zap } from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  stock: number;
  image_url: string;
  category_name?: string;
}

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { userData } = useAuth();
  const router = useRouter();

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        setProduct(data.product);

        // Fetch related products
        const relRes = await fetch(`/api/products?limit=4`);
        const relData = await relRes.json();
        setRelatedProducts(
          (relData.products || []).filter((p: Product) => p.id !== parseInt(id)).slice(0, 4)
        );
      } catch (error) {
        console.error("Failed to fetch product:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  const handleAddToCart = () => {
    if (product) {
      addToCart(
        { id: product.id, name: product.name, price: product.price, image_url: product.image_url },
        quantity
      );
      toast.success(`${quantity}x ${product.name} added to cart!`);
    }
  };

  const handleBuyNow = () => {
    if (!userData) {
      router.push("/login");
      return;
    }
    if (product) {
      router.push(`/checkout?type=buy-now&id=${product.id}&qty=${quantity}`);
    }
  };

  const handleWishlist = async () => {
    if (!userData) {
      router.push("/login");
      return;
    }
    if (product) {
      const result = await toggleWishlist(product.id);
      if (result === "added") {
        toast.success("Added to Wishlist ❤️");
      } else if (result === "removed") {
        toast.success("Removed from Wishlist");
      } else if (result === "error") {
        toast.error("Failed to update wishlist. Please try again.");
      }
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="grid gap-8 md:grid-cols-2">
          <Skeleton className="aspect-square rounded-2xl" />
          <div className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-6 w-1/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <span className="text-6xl">😕</span>
        <h2 className="mt-4 text-2xl font-bold">Product Not Found</h2>
        <Link href="/shop">
          <Button className="mt-4 bg-candy-green">Back to Shop</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50/30 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <Link href="/shop" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-candy-green">
          <ArrowLeft className="h-4 w-4" /> Back to Shop
        </Link>

        <div className="grid gap-8 md:grid-cols-2 mt-4">
          {/* Product Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="relative aspect-square overflow-hidden rounded-2xl bg-gradient-to-br from-green-50 to-yellow-50"
          >
            {product.image_url ? (
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <span className="text-9xl">🍬</span>
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            {product.category_name && (
              <Badge className="bg-candy-green text-white">{product.category_name}</Badge>
            )}
            <h1 className="text-3xl font-bold md:text-4xl">{product.name}</h1>
            <p className="text-3xl font-bold text-candy-green">
              ₹{Number(product.price).toFixed(2)}
            </p>

            <Separator />

            {/* Description */}
            <div>
              <h3 className="mb-2 font-semibold">Description</h3>
              <p className="text-gray-600">
                {product.description || "A delicious traditional sweet made with premium ingredients."}
              </p>
            </div>

            {/* Ingredients */}
            <div>
              <h3 className="mb-2 font-semibold">Ingredients</h3>
              <p className="text-gray-600">
                Sugar, Ghee, Flour, Cardamom, Cashew nuts, and other natural ingredients.
              </p>
            </div>

            <Separator />

            {/* Stock */}
            <div className="flex items-center gap-2">
              <Package className="h-4 w-4 text-muted-foreground" />
              <span className={product.stock > 0 ? "text-green-600" : "text-red-600"}>
                {product.stock > 0 ? `${product.stock} in stock` : "Out of Stock"}
              </span>
            </div>

            {/* Quantity Selector + Add to Cart */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2 rounded-lg border p-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  <Minus className="h-4 w-4" />
                </Button>
                <span className="w-12 text-center text-lg font-semibold">{quantity}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <Button
                size="lg"
                onClick={handleAddToCart}
                disabled={product.stock <= 0}
                className="gap-2 bg-candy-green text-lg hover:bg-candy-green/90"
              >
                <ShoppingCart className="h-5 w-5" />
                Add to Cart - ₹{(product.price * quantity).toFixed(2)}
              </Button>
            </div>

            {/* Buy Now + Wishlist */}
            <div className="flex items-center gap-3">
              <Button
                size="lg"
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="gap-2 bg-amber-500 text-lg text-white hover:bg-amber-600"
              >
                <Zap className="h-5 w-5" />
                Buy Now
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleWishlist}
                className={`gap-2 ${
                  product && isInWishlist(product.id)
                    ? "border-red-300 text-red-500 hover:bg-red-50"
                    : "hover:border-red-300 hover:text-red-500"
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${
                    product && isInWishlist(product.id) ? "fill-red-500" : ""
                  }`}
                />
                {product && isInWishlist(product.id) ? "Wishlisted" : "Wishlist"}
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16"
          >
            <h2 className="mb-6 text-2xl font-bold">You May Also Like</h2>
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-4">
              {relatedProducts.map((rp) => (
                <Link key={rp.id} href={`/shop/${rp.id}`}>
                  <Card className="group overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="relative aspect-square bg-gradient-to-br from-green-50 to-yellow-50">
                      {rp.image_url ? (
                        <Image src={rp.image_url} alt={rp.name} fill className="object-cover" />
                      ) : (
                        <div className="flex h-full items-center justify-center text-4xl">🍬</div>
                      )}
                    </div>
                    <CardContent className="p-3">
                      <h4 className="font-medium line-clamp-1">{rp.name}</h4>
                      <p className="font-bold text-candy-green">₹{Number(rp.price).toFixed(2)}</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </motion.section>
        )}
      </div>
    </div>
  );
}
