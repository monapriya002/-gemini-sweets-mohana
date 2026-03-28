"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Package, ArrowRight, Home } from "lucide-react";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center bg-gradient-to-b from-green-50/30 to-white">
        <div className="container mx-auto px-4 py-16">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="mx-auto max-w-lg"
          >
            <Card className="overflow-hidden border-0 shadow-xl">
              <div className="bg-gradient-to-r from-candy-green to-green-600 p-8 text-center text-white">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                >
                  <CheckCircle className="mx-auto h-20 w-20" />
                </motion.div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="mt-4 text-3xl font-bold"
                >
                  Order Placed! 🎉
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.6 }}
                  className="mt-2 text-green-100"
                >
                  Thank you for your order!
                </motion.p>
              </div>
              <CardContent className="p-8 text-center space-y-6">
                {orderId && (
                  <div className="rounded-lg bg-green-50 p-4">
                    <p className="text-sm text-muted-foreground">Order Number</p>
                    <p className="text-2xl font-bold text-candy-green">#{orderId}</p>
                  </div>
                )}
                <div className="space-y-2">
                  <p className="text-gray-600">
                    Your order has been placed successfully and is being processed. 
                    You&apos;ll receive updates on your order status.
                  </p>
                  <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                    <Package className="h-4 w-4" />
                    <span>Estimated delivery: 2-3 business days</span>
                  </div>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <Link href="/dashboard">
                    <Button className="w-full gap-2 bg-candy-green hover:bg-candy-green/90 sm:w-auto">
                      <Package className="h-4 w-4" /> View Orders
                    </Button>
                  </Link>
                  <Link href="/shop">
                    <Button variant="outline" className="w-full gap-2 sm:w-auto">
                      Continue Shopping <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button variant="ghost" className="w-full gap-2 sm:w-auto">
                      <Home className="h-4 w-4" /> Home
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p>Loading...</p></div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
