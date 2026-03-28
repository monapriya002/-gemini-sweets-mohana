import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifySession } from "@/lib/session";

export async function GET(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const session = await verifySession(sessionToken);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Admin can see all orders, user can see only their own
    let orders;
    if (session.role === "admin") {
      orders = await query(
        `SELECT o.*, u.name as user_name, u.email as user_email 
         FROM orders o 
         LEFT JOIN users u ON o.user_id = u.id 
         ORDER BY o.created_at DESC`
      );
    } else {
      const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
      if (users.length === 0) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      orders = await query(
        "SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC",
        [users[0].id]
      );
    }

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Get orders error:", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const session = await verifySession(sessionToken);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { items, address, phone, payment_method } = await request.json();

    if (!items || items.length === 0 || !address) {
      return NextResponse.json({ error: "Items and address are required" }, { status: 400 });
    }

    // Get user ID
    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userId = users[0].id;
    const totalAmount = items.reduce(
      (sum: number, item: { price: number; quantity: number }) => sum + item.price * item.quantity,
      0
    );

    // Create order
    const orderResult = await query(
      "INSERT INTO orders (user_id, total_amount, status, address, phone, payment_method) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [userId, totalAmount, "pending", address, phone || "", payment_method || "cod"]
    );

    const order = orderResult[0];

    // Create order items
    for (const item of items) {
      await query(
        "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)",
        [order.id, item.id, item.quantity, item.price]
      );

      // Update stock
      await query(
        "UPDATE products SET stock = stock - $1 WHERE id = $2",
        [item.quantity, item.id]
      );
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Create order error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
