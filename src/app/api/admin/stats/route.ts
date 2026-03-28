import { NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET() {
  try {
    const [products, orders, users, revenue] = await Promise.all([
      query("SELECT COUNT(*) as count FROM products"),
      query("SELECT COUNT(*) as count FROM orders"),
      query("SELECT COUNT(*) as count FROM users"),
      query("SELECT COALESCE(SUM(total_amount), 0) as total FROM orders WHERE status != 'cancelled'"),
    ]);

    const recentOrders = await query(
      `SELECT o.*, u.name as user_name FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 10`
    );

    return NextResponse.json({
      stats: {
        totalProducts: parseInt(products[0].count as string),
        totalOrders: parseInt(orders[0].count as string),
        totalUsers: parseInt(users[0].count as string),
        totalRevenue: parseFloat(revenue[0].total as string),
      },
      recentOrders,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
