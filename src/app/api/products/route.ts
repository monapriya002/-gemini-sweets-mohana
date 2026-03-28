import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") || "";
    const category = searchParams.get("category") || "";
    const sort = searchParams.get("sort") || "name";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "12");
    const offset = (page - 1) * limit;

    let whereClause = "WHERE 1=1";
    const params: unknown[] = [];
    let paramIndex = 1;

    if (search) {
      whereClause += ` AND LOWER(p.name) LIKE LOWER($${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (category) {
      whereClause += ` AND p.category_id = $${paramIndex}`;
      params.push(parseInt(category));
      paramIndex++;
    }

    let orderClause = "ORDER BY p.name ASC";
    if (sort === "price_asc") orderClause = "ORDER BY p.price ASC";
    else if (sort === "price_desc") orderClause = "ORDER BY p.price DESC";
    else if (sort === "newest") orderClause = "ORDER BY p.created_at DESC";

    const products = await query(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ${whereClause} ${orderClause} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...params, limit, offset]
    );

    const countResult = await query(
      `SELECT COUNT(*) as total FROM products p ${whereClause}`,
      params
    );

    return NextResponse.json({
      products,
      total: parseInt(countResult[0].total as string),
      page,
      totalPages: Math.ceil(parseInt(countResult[0].total as string) / limit),
    });
  } catch (error) {
    console.error("Get products error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: "Failed to fetch products", details: errorMessage }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, price, stock, image_url, category_id } = body;

    if (!name || !price) {
      return NextResponse.json({ error: "Name and price are required" }, { status: 400 });
    }

    const result = await query(
      "INSERT INTO products (name, description, price, stock, image_url, category_id) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
      [name, description || "", price, stock || 0, image_url || "", category_id || null]
    );

    return NextResponse.json({ product: result[0] }, { status: 201 });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
