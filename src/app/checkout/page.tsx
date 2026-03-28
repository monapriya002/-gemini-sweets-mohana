"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { motion } from "framer-motion";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/lib/cart-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CreditCard, Truck, ShoppingBag, Zap, Smartphone, Lock } from "lucide-react";
import { toast } from "sonner";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

interface BuyNowProduct {
  id: number;
  name: string;
  price: number;
  image_url: string;
  stock: number;
}

function CheckoutContent() {
  const { items: cartItems, totalPrice: cartTotal, clearCart } = useCart();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    address: "",
    phone: "",
    paymentMethod: "cod",
  });
  const [onlineType, setOnlineType] = useState<"upi" | "card">("upi");
  const [upiId, setUpiId] = useState("");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: "",
  });
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);

  // Buy-now state
  const isBuyNow = searchParams.get("type") === "buy-now";
  const buyNowProductId = searchParams.get("id");
  const buyNowQty = parseInt(searchParams.get("qty") || "1");
  const [buyNowProduct, setBuyNowProduct] = useState<BuyNowProduct | null>(null);
  const [buyNowLoading, setBuyNowLoading] = useState(isBuyNow);

  useEffect(() => {
    if (isBuyNow && buyNowProductId) {
      const fetchProduct = async () => {
        setBuyNowLoading(true);
        try {
          const res = await fetch(`/api/products/${buyNowProductId}`);
          if (res.ok) {
            const data = await res.json();
            setBuyNowProduct(data.product);
          }
        } catch (error) {
          console.error("Failed to fetch buy-now product:", error);
        } finally {
          setBuyNowLoading(false);
        }
      };
      fetchProduct();
    }
  }, [isBuyNow, buyNowProductId]);

  // Determine what we're checking out
  const checkoutItems = isBuyNow && buyNowProduct
    ? [{ id: buyNowProduct.id, name: buyNowProduct.name, price: Number(buyNowProduct.price), image_url: buyNowProduct.image_url, quantity: buyNowQty }]
    : cartItems;

  const totalPrice = isBuyNow && buyNowProduct
    ? Number(buyNowProduct.price) * buyNowQty
    : cartTotal;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.address || !form.phone) {
      toast.error("Please fill in all required fields");
      return;
    }
    if (checkoutItems.length === 0) {
      toast.error("No items to checkout");
      return;
    }
    if (form.paymentMethod === "online" && !paymentConfirmed) {
      toast.error("Please confirm your online payment details");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: checkoutItems.map((item) => ({
            id: item.id,
            quantity: item.quantity,
            price: item.price,
          })),
          address: form.address,
          phone: form.phone,
          payment_method: form.paymentMethod === "online" ? `online_${onlineType}` : form.paymentMethod,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        if (!isBuyNow) {
          clearCart();
        }
        toast.success("Order placed successfully! 🎉");
        router.push(`/order-success?order=${data.order?.id || ""}`);
      } else {
        const data = await res.json();
        toast.error(data.error || "Failed to place order");
      }
    } catch {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isEmpty = !isBuyNow && cartItems.length === 0;
  const isStillLoading = isBuyNow && buyNowLoading;

  if (isEmpty && !isStillLoading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <ShoppingBag className="mx-auto h-16 w-16 text-muted-foreground/50" />
            <h2 className="mt-4 text-xl font-bold">Your cart is empty</h2>
            <Button onClick={() => router.push("/shop")} className="mt-4 bg-candy-green">
              Go Shopping
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-gradient-to-b from-green-50/30 to-white">
        <div className="container mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex items-center gap-3"
          >
            <h1 className="text-3xl font-bold text-candy-green">Checkout</h1>
            {isBuyNow && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-700">
                <Zap className="h-3.5 w-3.5" /> Buy Now
              </span>
            )}
          </motion.div>

          {isStillLoading ? (
            <div className="py-20 text-center text-muted-foreground">Loading product details...</div>
          ) : (
            <div className="grid gap-8 lg:grid-cols-3">
              {/* Checkout Form */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="lg:col-span-2"
              >
                <form onSubmit={handleSubmit}>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Truck className="h-5 w-5" /> Shipping Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="address">Delivery Address *</Label>
                        <Textarea
                          id="address"
                          placeholder="Enter your full delivery address"
                          rows={3}
                          value={form.address}
                          onChange={(e) => setForm({ ...form, address: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Phone Number *</Label>
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+91 98765 43210"
                          value={form.phone}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Payment Method</Label>
                        <Select
                          value={form.paymentMethod}
                          onValueChange={(v) => {
                            setForm({ ...form, paymentMethod: v });
                            setPaymentConfirmed(false);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="cod">
                              <span className="flex items-center gap-2">
                                <Truck className="h-4 w-4" /> Cash on Delivery
                              </span>
                            </SelectItem>
                            <SelectItem value="online">
                              <span className="flex items-center gap-2">
                                <CreditCard className="h-4 w-4" /> Online Payment
                              </span>
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Online Payment Sub-options */}
                      {form.paymentMethod === "online" && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="space-y-4 rounded-lg border border-blue-200 bg-blue-50/50 p-4"
                        >
                          <Label className="text-sm font-semibold">Select Payment Type</Label>
                          <RadioGroup
                            value={onlineType}
                            onValueChange={(v) => {
                              setOnlineType(v as "upi" | "card");
                              setPaymentConfirmed(false);
                            }}
                            className="flex gap-4"
                          >
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="upi" id="upi" />
                              <Label htmlFor="upi" className="flex items-center gap-2 cursor-pointer">
                                <Smartphone className="h-4 w-4" /> UPI
                              </Label>
                            </div>
                            <div className="flex items-center space-x-2">
                              <RadioGroupItem value="card" id="card" />
                              <Label htmlFor="card" className="flex items-center gap-2 cursor-pointer">
                                <CreditCard className="h-4 w-4" /> Card
                              </Label>
                            </div>
                          </RadioGroup>

                          {/* UPI Payment */}
                          {onlineType === "upi" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="space-y-3"
                            >
                              <div className="space-y-2">
                                <Label htmlFor="upi-id">UPI ID *</Label>
                                <Input
                                  id="upi-id"
                                  type="text"
                                  placeholder="yourname@upi"
                                  value={upiId}
                                  onChange={(e) => {
                                    setUpiId(e.target.value);
                                    setPaymentConfirmed(false);
                                  }}
                                  className="border-blue-200 focus:border-blue-400"
                                />
                                <p className="text-xs text-muted-foreground">Enter your UPI ID (e.g., name@paytm, name@gpay)</p>
                              </div>
                              {!paymentConfirmed ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => {
                                    if (!upiId || !upiId.includes("@")) {
                                      toast.error("Please enter a valid UPI ID");
                                      return;
                                    }
                                    setPaymentConfirmed(true);
                                    toast.success("UPI payment confirmed!");
                                  }}
                                  className="w-full gap-2 border-blue-400 text-blue-600 hover:bg-blue-50"
                                >
                                  <Lock className="h-4 w-4" /> Confirm UPI Payment
                                </Button>
                              ) : (
                                <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                                  <Lock className="h-4 w-4" /> UPI payment confirmed ({upiId})
                                </div>
                              )}
                            </motion.div>
                          )}

                          {/* Card Payment */}
                          {onlineType === "card" && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="space-y-3"
                            >
                              <div className="space-y-2">
                                <Label htmlFor="card-name">Cardholder Name *</Label>
                                <Input
                                  id="card-name"
                                  type="text"
                                  placeholder="Name on card"
                                  value={cardDetails.name}
                                  onChange={(e) => {
                                    setCardDetails({ ...cardDetails, name: e.target.value });
                                    setPaymentConfirmed(false);
                                  }}
                                  className="border-blue-200 focus:border-blue-400"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="card-number">Card Number *</Label>
                                <Input
                                  id="card-number"
                                  type="text"
                                  placeholder="1234 5678 9012 3456"
                                  maxLength={19}
                                  value={cardDetails.number}
                                  onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, "").replace(/(\d{4})/g, "$1 ").trim();
                                    setCardDetails({ ...cardDetails, number: val });
                                    setPaymentConfirmed(false);
                                  }}
                                  className="border-blue-200 focus:border-blue-400 font-mono"
                                />
                              </div>
                              <div className="grid grid-cols-2 gap-3">
                                <div className="space-y-2">
                                  <Label htmlFor="card-expiry">Validity (MM/YY) *</Label>
                                  <Input
                                    id="card-expiry"
                                    type="text"
                                    placeholder="MM/YY"
                                    maxLength={5}
                                    value={cardDetails.expiry}
                                    onChange={(e) => {
                                      let val = e.target.value.replace(/\D/g, "");
                                      if (val.length >= 2) val = val.slice(0, 2) + "/" + val.slice(2);
                                      setCardDetails({ ...cardDetails, expiry: val });
                                      setPaymentConfirmed(false);
                                    }}
                                    className="border-blue-200 focus:border-blue-400 font-mono"
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label htmlFor="card-cvv">CVV *</Label>
                                  <Input
                                    id="card-cvv"
                                    type="password"
                                    placeholder="•••"
                                    maxLength={4}
                                    value={cardDetails.cvv}
                                    onChange={(e) => {
                                      setCardDetails({ ...cardDetails, cvv: e.target.value.replace(/\D/g, "") });
                                      setPaymentConfirmed(false);
                                    }}
                                    className="border-blue-200 focus:border-blue-400 font-mono"
                                  />
                                </div>
                              </div>
                              {!paymentConfirmed ? (
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => {
                                    const num = cardDetails.number.replace(/\s/g, "");
                                    if (!cardDetails.name.trim()) {
                                      toast.error("Please enter cardholder name");
                                      return;
                                    }
                                    if (num.length < 13 || num.length > 19) {
                                      toast.error("Please enter a valid card number");
                                      return;
                                    }
                                    if (!cardDetails.expiry || cardDetails.expiry.length < 5) {
                                      toast.error("Please enter a valid expiry date");
                                      return;
                                    }
                                    if (!cardDetails.cvv || cardDetails.cvv.length < 3) {
                                      toast.error("Please enter a valid CVV");
                                      return;
                                    }
                                    setPaymentConfirmed(true);
                                    toast.success("Card payment confirmed!");
                                  }}
                                  className="w-full gap-2 border-blue-400 text-blue-600 hover:bg-blue-50"
                                >
                                  <Lock className="h-4 w-4" /> Confirm Card Payment
                                </Button>
                              ) : (
                                <div className="flex items-center gap-2 rounded-lg bg-green-50 border border-green-200 p-3 text-sm text-green-700">
                                  <Lock className="h-4 w-4" /> Card payment confirmed (****{cardDetails.number.replace(/\s/g, "").slice(-4)})
                                </div>
                              )}
                            </motion.div>
                          )}
                        </motion.div>
                      )}

                      <Button
                        type="submit"
                        disabled={loading || (form.paymentMethod === "online" && !paymentConfirmed)}
                        className="w-full gap-2 bg-candy-green text-lg hover:bg-candy-green/90"
                      >
                        {loading ? "Placing Order..." : `Place Order - ₹${totalPrice.toFixed(2)}`}
                      </Button>
                    </CardContent>
                  </Card>
                </form>
              </motion.div>

              {/* Order Summary */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                <Card className="sticky top-20">
                  <CardHeader>
                    <CardTitle>Order Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {checkoutItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-green-50">
                          {item.image_url ? (
                            <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                          ) : (
                            <div className="flex h-full items-center justify-center text-xl">🍬</div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium line-clamp-1">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty: {item.quantity}</p>
                        </div>
                        <span className="text-sm font-semibold">₹{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    <Separator />
                    <div className="flex justify-between text-sm">
                      <span>Subtotal</span>
                      <span>₹{totalPrice.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Delivery</span>
                      <span className="text-green-600">Free</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span className="text-candy-green">₹{totalPrice.toFixed(2)}</span>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p>Loading checkout...</p></div>}>
      <CheckoutContent />
    </Suspense>
  );
}
