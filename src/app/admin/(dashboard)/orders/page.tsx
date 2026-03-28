"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Package, Eye, Search } from "lucide-react";
import { toast } from "sonner";

interface OrderItem {
  id: number;
  product_name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  user_email: string;
  user_name: string;
  total_amount: number;
  status: string;
  shipping_address: string;
  phone: string;
  payment_method: string;
  created_at: string;
  items?: OrderItem[];
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-600/30 text-yellow-400 border-yellow-600",
  confirmed: "bg-cyan-600/30 text-cyan-400 border-cyan-600",
  processing: "bg-blue-600/30 text-blue-400 border-blue-600",
  shipping: "bg-purple-600/30 text-purple-400 border-purple-600",
  shipped: "bg-purple-600/30 text-purple-400 border-purple-600",
  delivered: "bg-green-600/30 text-green-400 border-green-600",
  cancelled: "bg-red-600/30 text-red-400 border-red-600",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const fetchOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(data.orders || []);
    } catch (error) {
      console.error("Failed to fetch:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleViewDetails = async (order: Order) => {
    try {
      const res = await fetch(`/api/orders/${order.id}`);
      const data = await res.json();
      setDetailOrder(data.order || order);
      setDetailOpen(true);
    } catch {
      setDetailOrder(order);
      setDetailOpen(true);
    }
  };

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        toast.success(`Order #${orderId} updated to ${newStatus}`);
        fetchOrders();
        if (detailOrder?.id === orderId) {
          setDetailOrder({ ...detailOrder, status: newStatus });
        }
      } else {
        toast.error("Failed to update order status");
      }
    } catch {
      toast.error("Something went wrong");
    }
  };

  const filtered = orders.filter((o) => {
    const matchesStatus = statusFilter === "all" || o.status === statusFilter;
    const matchesSearch =
      !search ||
      o.user_email?.toLowerCase().includes(search.toLowerCase()) ||
      o.user_name?.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toString().includes(search);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="p-6 space-y-6">
      <motion.h1
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-2xl font-bold text-white"
      >
        Order Management
      </motion.h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by email, name, or order ID..."
            className="pl-10 border-gray-700 bg-gray-800 text-white"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px] border-gray-700 bg-gray-800 text-white">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent className="bg-gray-800 border-gray-700 text-white">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="processing">Processing</SelectItem>
            <SelectItem value="shipping">Shipping</SelectItem>
            <SelectItem value="delivered">Delivered</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Orders Table */}
      <Card className="bg-gray-900 border-gray-800">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Package className="h-5 w-5" /> Orders ({filtered.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-gray-400 py-8 text-center">Loading...</p>
          ) : filtered.length === 0 ? (
            <p className="text-gray-400 py-8 text-center">No orders found.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="border-gray-800 hover:bg-transparent">
                    <TableHead className="text-gray-400">Order ID</TableHead>
                    <TableHead className="text-gray-400">Customer</TableHead>
                    <TableHead className="text-gray-400">Total</TableHead>
                    <TableHead className="text-gray-400">Status</TableHead>
                    <TableHead className="text-gray-400">Date</TableHead>
                    <TableHead className="text-gray-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((order) => (
                    <TableRow key={order.id} className="border-gray-800 hover:bg-gray-800/50">
                      <TableCell className="text-white font-medium">#{order.id}</TableCell>
                      <TableCell>
                        <div>
                          <p className="text-white text-sm">{order.user_name || "N/A"}</p>
                          <p className="text-gray-400 text-xs">{order.user_email}</p>
                        </div>
                      </TableCell>
                      <TableCell className="text-candy-yellow font-semibold">
                        ₹{Number(order.total_amount).toFixed(2)}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline" className={statusColors[order.status] || "text-gray-400"}>
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-300 text-sm">
                        {new Date(order.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost" onClick={() => handleViewDetails(order)} className="text-blue-400 hover:text-blue-300 hover:bg-blue-500/10">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Select onValueChange={(val) => handleStatusChange(order.id, val)}>
                            <SelectTrigger className="h-8 w-[130px] border-gray-700 bg-gray-800 text-white text-xs">
                              <SelectValue placeholder="Change" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-700 text-white">
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="confirmed">Confirmed</SelectItem>
                              <SelectItem value="processing">Processing</SelectItem>
                              <SelectItem value="shipping">Shipping</SelectItem>
                              <SelectItem value="delivered">Delivered</SelectItem>
                              <SelectItem value="cancelled">Cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="bg-gray-900 border-gray-800 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle>Order #{detailOrder?.id} Details</DialogTitle>
          </DialogHeader>
          {detailOrder && (
            <div className="space-y-4 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <p className="text-gray-400">Customer</p>
                  <p className="text-white">{detailOrder.user_name || "N/A"}</p>
                  <p className="text-gray-400 text-xs">{detailOrder.user_email}</p>
                </div>
                <div>
                  <p className="text-gray-400">Status</p>
                  <Badge variant="outline" className={statusColors[detailOrder.status] || "text-gray-400"}>
                    {detailOrder.status}
                  </Badge>
                </div>
                <div>
                  <p className="text-gray-400">Phone</p>
                  <p className="text-white">{detailOrder.phone || "N/A"}</p>
                </div>
                <div>
                  <p className="text-gray-400">Payment</p>
                  <p className="text-white capitalize">{detailOrder.payment_method || "N/A"}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-gray-400">Address</p>
                  <p className="text-white">{detailOrder.shipping_address || "N/A"}</p>
                </div>
              </div>

              {detailOrder.items && detailOrder.items.length > 0 && (
                <div>
                  <p className="text-gray-400 mb-2">Items</p>
                  <div className="space-y-1 bg-gray-800 p-3 rounded-lg">
                    {detailOrder.items.map((item) => (
                      <div key={item.id} className="flex justify-between text-gray-300">
                        <span>{item.product_name} x{item.quantity}</span>
                        <span>₹{(item.quantity * Number(item.price)).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="border-t border-gray-700 mt-2 pt-2 flex justify-between text-white font-semibold">
                      <span>Total</span>
                      <span className="text-candy-yellow">₹{Number(detailOrder.total_amount).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <Select onValueChange={(val) => handleStatusChange(detailOrder.id, val)}>
                  <SelectTrigger className="flex-1 border-gray-700 bg-gray-800 text-white">
                    <SelectValue placeholder="Update status..." />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700 text-white">
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="processing">Processing</SelectItem>
                    <SelectItem value="shipping">Shipping</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
