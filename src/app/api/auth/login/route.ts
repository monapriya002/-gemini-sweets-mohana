import { NextRequest, NextResponse } from "next/server";
import { verifyIdToken } from "@/lib/firebase-admin";
import { query } from "@/lib/db";
import { createSession } from "@/lib/session";

export async function POST(request: NextRequest) {
  try {
    const { token } = await request.json();

    if (!token) {
      return NextResponse.json({ error: "Token is required" }, { status: 400 });
    }

    // Verify Firebase token
    const decoded = await verifyIdToken(token);
    if (!decoded) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // Fetch user from database
    const users = await query("SELECT * FROM users WHERE firebase_uid = $1", [decoded.uid]);
    
    let user;
    if (users.length === 0) {
      // Auto-create admin account if the email matches the admin email
      const ADMIN_EMAIL = "geminisweets@admin.com";
      if (decoded.email === ADMIN_EMAIL) {
        const result = await query(
          "INSERT INTO users (firebase_uid, name, email, role) VALUES ($1, $2, $3, $4) RETURNING *",
          [decoded.uid, "Admin", decoded.email, "admin"]
        );
        user = result[0];
        console.log("Admin user auto-created in database:", decoded.uid);
      } else {
        return NextResponse.json({ error: "User not found. Please register first." }, { status: 404 });
      }
    } else {
      user = users[0];
    }

    // Create session
    const session = await createSession({
      uid: decoded.uid,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json({
      message: "Login successful",
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });

    response.cookies.set("session", session, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
