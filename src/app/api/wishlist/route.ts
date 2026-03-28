import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { verifySession } from "@/lib/session";

// GET: Fetch user's wishlist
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

    const wishlistItems = await query(
      `SELECT w.id, w.product_id, w.created_at,
              p.name, p.description, p.price, p.stock, p.image_url,
              c.name as category_name
       FROM wishlist w
       JOIN products p ON w.product_id = p.id
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE w.user_id = $1
       ORDER BY w.created_at DESC`,
      [users[0].id]
    );

    return NextResponse.json({ wishlist: wishlistItems });
  } catch (error) {
    console.error("Get wishlist error:", error);
    return NextResponse.json({ error: "Failed to fetch wishlist" }, { status: 500 });
  }
}

// POST: Add/Toggle wishlist item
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

    const { product_id } = await request.json();
    if (!product_id) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const userId = users[0].id;

    // Check if already in wishlist
    const existing = await query(
      "SELECT id FROM wishlist WHERE user_id = $1 AND product_id = $2",
      [userId, product_id]
    );

    if (existing.length > 0) {
      // Remove from wishlist
      await query("DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2", [userId, product_id]);
      return NextResponse.json({ action: "removed", message: "Removed from wishlist" });
    } else {
      // Add to wishlist
      await query(
        "INSERT INTO wishlist (user_id, product_id) VALUES ($1, $2)",
        [userId, product_id]
      );
      return NextResponse.json({ action: "added", message: "Added to wishlist" }, { status: 201 });
    }
  } catch (error) {
    console.error("Toggle wishlist error:", error);
    return NextResponse.json({ error: "Failed to update wishlist" }, { status: 500 });
  }
}

// DELETE: Remove from wishlist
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
    if (!productId) {
      return NextResponse.json({ error: "Product ID is required" }, { status: 400 });
    }

    const users = await query("SELECT id FROM users WHERE firebase_uid = $1", [session.uid]);
    if (users.length === 0) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await query("DELETE FROM wishlist WHERE user_id = $1 AND product_id = $2", [users[0].id, parseInt(productId)]);
    return NextResponse.json({ message: "Removed from wishlist" });
  } catch (error) {
    console.error("Delete wishlist error:", error);
    return NextResponse.json({ error: "Failed to remove from wishlist" }, { status: 500 });
  }
}
