import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifySession } from "@/lib/session";

// GET: Fetch user's cart from DB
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

    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const cartItems = await query(
      `SELECT ci.id, ci.product_id, ci.quantity,
              p.name, p.price, p.stock, p.image_url
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = $1
       ORDER BY ci.created_at DESC`,
      [users[0].id]
    );

    // Map to expected format
    const items = cartItems.map((item: Record<string, unknown>) => ({
      id: item.product_id as number,
      name: item.name as string,
      price: Number(item.price),
      image_url: item.image_url as string,
      quantity: item.quantity as number,
    }));

    return NextResponse.json({ items });
  } catch (error) {
    console.error("Get cart error:", error);
    return NextResponse.json({ error: "Failed to fetch cart" }, { status: 500 });
  }
}

// POST: Add item to cart or update quantity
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

    const { product_id, quantity = 1 } = await request.json();
    if (!product_id) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userId = users[0].id;

    // Check if item already in cart
    const existing = await query(
      "SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2",
      [userId, product_id]
    );

    if (existing.length > 0) {
      // Update quantity
      const newQuantity = (existing[0].quantity as number) + quantity;
      await query(
        "UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3",
        [newQuantity, userId, product_id]
      );
    } else {
      // Insert new cart item
      await query(
        "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)",
        [userId, product_id, quantity]
      );
    }

    return NextResponse.json({ message: "Cart updated" }, { status: 201 });
  } catch (error) {
    console.error("Add to cart error:", error);
    return NextResponse.json({ error: "Failed to add to cart" }, { status: 500 });
  }
}

// PUT: Update cart item quantity
export async function PUT(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const session = await verifySession(sessionToken);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { product_id, quantity } = await request.json();
    if (!product_id || quantity === undefined) {
      return NextResponse.json({ error: "Product ID and quantity are required" }, { status: 400 });
    }

    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (quantity <= 0) {
      await query("DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2", [users[0].id, product_id]);
    } else {
      await query(
        "UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3",
        [quantity, users[0].id, product_id]
      );
    }

    return NextResponse.json({ message: "Cart updated" });
  } catch (error) {
    console.error("Update cart error:", error);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

// DELETE: Remove item from cart or clear cart
export async function DELETE(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const session = await verifySession(sessionToken);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const productId = searchParams.get("product_id");
    const clearAll = searchParams.get("clear") === "true";

    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (clearAll) {
      await query("DELETE FROM cart_items WHERE user_id = $1", [users[0].id]);
    } else if (productId) {
      await query("DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2", [users[0].id, parseInt(productId)]);
    } else {
      return NextResponse.json({ error: "Product ID or clear flag is required" }, { status: 400 });
    }

    return NextResponse.json({ message: "Cart updated" });
  } catch (error) {
    console.error("Delete cart error:", error);
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 });
  }
}

// PATCH: Sync localStorage cart to DB (used after login)
export async function PATCH(request: NextRequest) {
  try {
    const sessionToken = request.cookies.get("session")?.value;
    if (!sessionToken) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const session = await verifySession(sessionToken);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { items } = await request.json();
    if (!items || !Array.isArray(items)) {
      return NextResponse.json({ error: "Items array is required" }, { status: 400 });
    }

    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userId = users[0].id;

    // Merge localStorage items with DB cart
    for (const item of items) {
      const existing = await query(
        "SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2",
        [userId, item.id]
      );
      if (existing.length > 0) {
        // Keep the higher quantity
        const newQty = Math.max(existing[0].quantity as number, item.quantity);
        await query(
          "UPDATE cart_items SET quantity = $1 WHERE user_id = $2 AND product_id = $3",
          [newQty, userId, item.id]
        );
      } else {
        await query(
          "INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)",
          [userId, item.id, item.quantity]
        );
      }
    }

    return NextResponse.json({ message: "Cart synced" });
  } catch (error) {
    console.error("Sync cart error:", error);
    return NextResponse.json({ error: "Failed to sync cart" }, { status: 500 });
  }
}
