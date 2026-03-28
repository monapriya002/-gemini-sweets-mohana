import { NextResponse } from "next/server";
import { setupDatabase } from "@/lib/setup-db";
import { getAdminAuth } from "@/lib/firebase-admin";
import { query } from "@/lib/db";

const ADMIN_EMAIL = "geminisweets@admin.com";
const ADMIN_PASSWORD = "GeminiSweets@mdu";
const ADMIN_NAME = "Admin";

async function setupAdminAccount() {
  const adminAuth = getAdminAuth();

  let firebaseUid: string;

  // Step 1: Create or get admin user in Firebase Authentication
  try {
    // Check if admin user already exists in Firebase
    const existingUser = await adminAuth.getUserByEmail(ADMIN_EMAIL);
    firebaseUid = existingUser.uid;
    console.log("Admin Firebase user already exists:", firebaseUid);
  } catch {
    // User doesn't exist in Firebase, create them
    try {
      const newUser = await adminAuth.createUser({
        email: ADMIN_EMAIL,
        password: ADMIN_PASSWORD,
        displayName: ADMIN_NAME,
      });
      firebaseUid = newUser.uid;
      console.log("Admin Firebase user created:", firebaseUid);
    } catch (createError) {
      console.error("Failed to create admin Firebase user:", createError);
      throw createError;
    }
  }

  // Step 2: Insert or update admin user in the database
  const existingDbUser = await query(
    "SELECT * FROM users WHERE firebase_uid = $1",
    [firebaseUid]
  );

  if (existingDbUser.length === 0) {
    // Insert admin user into database
    await query(
      "INSERT INTO users (firebase_uid, name, email, role) VALUES ($1, $2, $3, $4)",
      [firebaseUid, ADMIN_NAME, ADMIN_EMAIL, "admin"]
    );
    console.log("Admin user inserted into database");
  } else if (existingDbUser[0].role !== "admin") {
    // Update role to admin if user exists but isn't admin
    await query(
      "UPDATE users SET role = $1 WHERE firebase_uid = $2",
      ["admin", firebaseUid]
    );
    console.log("Admin user role updated in database");
  } else {
    console.log("Admin user already exists in database with admin role");
  }

  return firebaseUid;
}

export async function GET() {
  try {
    // Check if DATABASE_URL is set
    if (!process.env.DATABASE_URL) {
      return NextResponse.json({ 
        error: "DATABASE_URL environment variable is not set",
        hint: "Add DATABASE_URL to your Vercel environment variables"
      }, { status: 500 });
    }

    // Step 1: Set up database tables
    await setupDatabase();

    // Step 1.5: Migrate orders status constraint to include confirmed/shipping
    try {
      await query(`ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check`);
      await query(`ALTER TABLE orders ADD CONSTRAINT orders_status_check CHECK (status IN ('pending', 'confirmed', 'processing', 'shipping', 'shipped', 'delivered', 'cancelled'))`);
    } catch (migrationError) {
      console.error("Orders status constraint migration error:", migrationError);
    }

    // Step 2: Set up admin account
    let adminSetupMessage = "skipped (Firebase Admin not configured)";
    try {
      await setupAdminAccount();
      adminSetupMessage = "Admin account ready";
    } catch (adminError) {
      console.error("Admin setup error:", adminError);
      const adminErrorMessage = adminError instanceof Error ? adminError.message : "Unknown error";
      adminSetupMessage = `Admin setup failed: ${adminErrorMessage}`;
    }

    return NextResponse.json({ 
      message: "Database setup complete",
      admin: adminSetupMessage
    });
  } catch (error) {
    console.error("DB setup error:", error);
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ 
      error: "Database setup failed", 
      details: errorMessage 
    }, { status: 500 });
  }
}
