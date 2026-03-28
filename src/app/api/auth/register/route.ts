import { NextRequest, NextResponse } from "next/server";
import { verifyIdToken } from "@/lib/firebase-admin";
import { query } from "@/lib/db";
import { createSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const { token, name } = await request.json();
    
    if (!token || !name) {
      return NextResponse.json({ error: "Token and name are required" }, { status: 400 });
    }

    // Verify Firebase token
    const decoded = await verifyIdToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // Check if user already exists
    const existing = await query("SELECT * FROM users WHERE firebase_uid = $1", [decoded.uid]);
    if (existing.length > 0) {
      return NextResponse.json({ error: "User already exists" }, { status: 409 });
    }

    // Insert user into database
    const result = await query(
      "INSERT INTO users (firebase_uid, name, email, role) VALUES ($1, $2, $3, $4) RETURNING *",
      [decoded.uid, name, decoded.email, "user"]
    );

    const user = result[0];

    // Create session
    const session = await createSession({
      uid: decoded.uid,
      email: decoded.email || "",
      role: "user",
      name: name,
    });

    const response = NextResponse.json({ 
      message: "Registration successful",
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });

    response.cookies.set("session", session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Registration error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: "Registration failed", details: errorMessage }, { status: 500 });
  }
}
