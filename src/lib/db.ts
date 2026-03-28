import { neon } from "@neondatabase/serverless";

export function getDb() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL environment variable is not set. Please add it to your Vercel environment variables.");
  }
  return neon(process.env.DATABASE_URL);
}

// Helper to run queries using the proper .query() method for parameterized queries
export async function query(sqlString: string, params?: unknown[]) {
  const sql = getDb();
  return sql.query(sqlString, params || []);
}
