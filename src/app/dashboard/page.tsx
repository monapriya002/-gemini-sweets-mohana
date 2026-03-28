"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useCart } from "@/lib/cart-context";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { User, Package, Clock, Edit, Save, X, Heart, ShoppingCart, Trash2, Zap, CheckCircle, Circle, Truck, Ban, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useRouter } from "next/navigation";

interface Order {
  id: number;
  total_amount: number;
  status: string;
  address: string;
  payment_method: string;
  created_at: string;
}

interface OrderDetail extends Order {
  phone?: string;
  items?: { id: number; product_name: string; quantity: number; price: number; image_url?: string }[];
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-800",
  confirmed: "bg-cyan-100 text-cyan-800",
  processing: "bg-blue-100 text-blue-800",
  shipping: "bg-purple-100 text-purple-800",
  delivered: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const ORDER_STEPS = [
  { key: "pending", label: "Order Placed", icon: Package },
  { key: "confirmed", label: "Confirmed", icon: CheckCircle },
  { key: "processing", label: "Processing", icon: Clock },
  { key: "shipping", label: "Shipping", icon: Truck },
  { key: "delivered", label: "Delivered", icon: MapPin },
];

function getStepIndex(status: string) {
  if (status === "cancelled") return -1;
  const idx = ORDER_STEPS.findIndex((s) => s.key === status);
  return idx >= 0 ? idx : 0;
}

function OrderTrackingStepper({ status }: { status: string }) {
  const currentIdx = getStepIndex(status);
  const isCancelled = status === "cancelled";

  return (
    <div className="py-4">
      {isCancelled ? (
        <div className="flex flex-col items-center gap-3 py-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <Ban className="h-8 w-8 text-red-600" />
          </div>
          <p className="text-lg font-semibold text-red-600">Order Cancelled</p>
          <p className="text-sm text-muted-foreground">This order has been cancelled.</p>
        </div>
      ) : (
        <div className="relative">
          {/* Progress bar background */}
          <div className="absolute left-0 right-0 top-6 mx-8 h-1 rounded-full bg-gray-200" />
          {/* Active progress bar */}
          <motion.div
            initial={{ width: 0 }}
            animate={{
              width: `${(currentIdx / (ORDER_STEPS.length - 1)) * 100}%`,
            }}
            transition={{ duration: 0.8, ease: "easeInOut" }}
            className="absolute left-0 top-6 mx-8 h-1 rounded-full bg-candy-green"
          />
          {/* Steps */}
          <div className="relative flex justify-between">
            {ORDER_STEPS.map((step, i) => {
              const isCompleted = i <= currentIdx;
              const isCurrent = i === currentIdx;
              const StepIcon = step.icon;
              return (
                <div key={step.key} className="flex flex-col items-center gap-2" style={{ width: "20%" }}>
                  <motion.div
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ delay: i * 0.15 }}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border-2 transition-all ${
                      isCompleted
                        ? "border-candy-green bg-candy-green text-white shadow-lg shadow-green-200"
                        : "border-gray-300 bg-white text-gray-400"
                    } ${isCurrent ? "ring-4 ring-green-100" : ""}`}
                  >
                    {isCompleted && !isCurrent ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <StepIcon className="h-5 w-5" />
                    )}
                  </motion.div>
                  <span
                    className={`text-xs font-medium text-center ${
                      isCompleted ? "text-candy-green" : "text-gray-400"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { userData, user, refreshUserData } = useAuth();
  const { items: wishlistItems, removeFromWishlist, loading: wishlistLoading } = useWishlist();
  const { addToCart } = useCart();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [trackingOrder, setTrackingOrder] = useState<OrderDetail | null>(null);
  const [trackingOpen, setTrackingOpen] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    if (userData) setName(userData.name);
  }, [userData]);

  useEffect(() => {
    async function fetchOrders() {
      try {
        const res = await fetch("/api/orders");
        const data = await res.json();
        setOrders(data.orders || []);
      } catch (error) {
        console.error("Failed to fetch orders:", error);
      } finally {
        setLoadingOrders(false);
      }
    }
    fetchOrders();
  }, []);

  const handleTrackOrder = async (order: Order) => {
    setTrackingLoading(true);
    setTrackingOpen(true);
    try {
      const res = await fetch(`/api/orders/${order.id}`);
      const data = await res.json();
      setTrackingOrder({ ...order, ...data.order, items: data.items || [] });
    } catch {
      setTrackingOrder(order);
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!name.trim()) {
      toast.error("Name cannot be empty");
      return;
    }
    setSaving(true);
    try {
      const token = await user?.getIdToken();
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        toast.success("Profile updated!");
        await refreshUserData();
        setEditing(false);
      } else {
        toast.error("Failed to update profile");
      }
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 bg-gradient-to-b from-green-50/30 to-white">
        <div className="container mx-auto px-4 py-8">
          <motion.h1
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 text-3xl font-bold text-candy-green"
          >
            My Dashboard
          </motion.h1>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList>
              <TabsTrigger value="profile" className="gap-2">
                <User className="h-4 w-4" /> Profile
              </TabsTrigger>
              <TabsTrigger value="orders" className="gap-2">
                <Package className="h-4 w-4" /> Orders
              </TabsTrigger>
              <TabsTrigger value="wishlist" className="gap-2">
                <Heart className="h-4 w-4" /> Wishlist
                {wishlistItems.length > 0 && (
                  <Badge className="ml-1 h-5 w-5 rounded-full bg-red-500 p-0 text-[10px] text-white flex items-center justify-center">
                    {wishlistItems.length}
                  </Badge>
                )}
              </TabsTrigger>
            </TabsList>

            {/* Profile Tab */}
            <TabsContent value="profile">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Profile Details</CardTitle>
                    {!editing ? (
                      <Button variant="outline" size="sm" onClick={() => setEditing(true)} className="gap-2">
                        <Edit className="h-4 w-4" /> Edit
                      </Button>
                    ) : (
                      <div className="flex gap-2">
                        <Button size="sm" onClick={handleSaveProfile} disabled={saving} className="gap-2 bg-candy-green">
                          <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save"}
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => { setEditing(false); setName(userData?.name || ""); }}>
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div className="space-y-2">
                        <Label>Full Name</Label>
                        {editing ? (
                          <Input value={name} onChange={(e) => setName(e.target.value)} />
                        ) : (
                          <p className="rounded-lg border p-3 text-sm">{userData?.name}</p>
                        )}
                      </div>
                      <div className="space-y-2">
                        <Label>Email</Label>
                        <p className="rounded-lg border p-3 text-sm text-muted-foreground">{userData?.email}</p>
                      </div>
                      <div className="space-y-2">
                        <Label>Role</Label>
                        <div>
                          <Badge className="bg-candy-green text-white">{userData?.role}</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Orders Tab */}
            <TabsContent value="orders">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" /> Order History
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {loadingOrders ? (
                      <div className="space-y-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <Skeleton key={i} className="h-12 w-full" />
                        ))}
                      </div>
                    ) : orders.length === 0 ? (
                      <div className="py-12 text-center">
                        <Package className="mx-auto h-12 w-12 text-muted-foreground/50" />
                        <p className="mt-4 text-muted-foreground">No orders yet. Start shopping!</p>
                      </div>
                    ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Order #</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead>Amount</TableHead>
                            <TableHead>Payment</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Track</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {orders.map((order) => (
                            <TableRow key={order.id}>
                              <TableCell className="font-medium">#{order.id}</TableCell>
                              <TableCell>{new Date(order.created_at).toLocaleDateString()}</TableCell>
                              <TableCell>₹{Number(order.total_amount).toFixed(2)}</TableCell>
                              <TableCell className="uppercase">{order.payment_method}</TableCell>
                              <TableCell>
                                <Badge className={statusColors[order.status] || ""}>
                                  {order.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="gap-1 text-xs"
                                  onClick={() => handleTrackOrder(order)}
                                >
                                  <MapPin className="h-3.5 w-3.5" /> Track
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>

            {/* Wishlist Tab */}
            <TabsContent value="wishlist">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="h-5 w-5 text-red-500" /> My Wishlist
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {wishlistLoading ? (
                      <div className="space-y-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                          <Skeleton key={i} className="h-20 w-full" />
                        ))}
                      </div>
                    ) : wishlistItems.length === 0 ? (
                      <div className="py-12 text-center">
                        <Heart className="mx-auto h-12 w-12 text-muted-foreground/50" />
                        <p className="mt-4 text-muted-foreground">Your wishlist is empty</p>
                        <Link href="/shop">
                          <Button className="mt-4 bg-candy-green hover:bg-candy-green/90">Browse Sweets</Button>
                        </Link>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {wishlistItems.map((item) => (
                          <div key={item.product_id} className="flex items-center gap-4 rounded-lg border p-3">
                            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-green-50">
                              {item.image_url ? (
                                <Image src={item.image_url} alt={item.name} fill className="object-cover" />
                              ) : (
                                <div className="flex h-full items-center justify-center text-2xl">🍬</div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <Link href={`/shop/${item.product_id}`} className="font-semibold hover:text-candy-green transition-colors line-clamp-1">
                                {item.name}
                              </Link>
                              <p className="text-sm font-bold text-candy-green">₹{Number(item.price).toFixed(2)}</p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Button
                                size="sm"
                                onClick={() => {
                                  addToCart({
                                    id: item.product_id,
                                    name: item.name,
                                    price: Number(item.price),
                                    image_url: item.image_url,
                                  });
                                  removeFromWishlist(item.product_id);
                                  toast.success(`${item.name} moved to cart!`);
                                }}
                                disabled={item.stock <= 0}
                                className="gap-1 bg-candy-green hover:bg-candy-green/90"
                              >
                                <ShoppingCart className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">Cart</span>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => router.push(`/checkout?type=buy-now&id=${item.product_id}&qty=1`)}
                                disabled={item.stock <= 0}
                                className="gap-1 border-amber-500 text-amber-600 hover:bg-amber-50"
                              >
                                <Zap className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={async () => {
                                  await removeFromWishlist(item.product_id);
                                  toast.success("Removed from wishlist");
                                }}
                                className="text-red-500 hover:bg-red-50"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            </TabsContent>
          </Tabs>

          {/* Order Tracking Dialog */}
          <Dialog open={trackingOpen} onOpenChange={setTrackingOpen}>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-candy-green" /> Order #{trackingOrder?.id} - Tracking
                </DialogTitle>
              </DialogHeader>
              {trackingLoading ? (
                <div className="space-y-4 py-4">
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : trackingOrder ? (
                <div className="space-y-4">
                  {/* Order Tracking Stepper */}
                  <OrderTrackingStepper status={trackingOrder.status} />

                  {/* Order Info */}
                  <div className="grid grid-cols-2 gap-3 text-sm rounded-lg border p-4">
                    <div>
                      <p className="text-muted-foreground">Order Date</p>
                      <p className="font-medium">{new Date(trackingOrder.created_at).toLocaleDateString()}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Status</p>
                      <Badge className={statusColors[trackingOrder.status] || ""}>
                        {trackingOrder.status}
                      </Badge>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Payment</p>
                      <p className="font-medium uppercase">{trackingOrder.payment_method}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total</p>
                      <p className="font-semibold text-candy-green">₹{Number(trackingOrder.total_amount).toFixed(2)}</p>
                    </div>
                    <div className="col-span-2">
                      <p className="text-muted-foreground">Delivery Address</p>
                      <p className="font-medium">{trackingOrder.address}</p>
                    </div>
                  </div>

                  {/* Order Items */}
                  {trackingOrder.items && trackingOrder.items.length > 0 && (
                    <div className="rounded-lg border p-4 space-y-2">
                      <p className="text-sm font-semibold text-muted-foreground">Items</p>
                      {trackingOrder.items.map((item) => (
                        <div key={item.id} className="flex justify-between text-sm">
                          <span>{item.product_name} x{item.quantity}</span>
                          <span className="font-medium">₹{(item.quantity * Number(item.price)).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : null}
            </DialogContent>
          </Dialog>
        </div>
      </main>
      <Footer />
    </div>
  );
}
