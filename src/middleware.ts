import { NextRequest, NextResponse } from "next/server";
import { verifySession } from "@/lib/session";

const publicPaths = [
  "/",
  "/shop",
  "/cart",
  "/contact",
  "/login",
  "/register",
  "/admin/login",
  "/wishlist",
];

function isPublicPath(pathname: string): boolean {
  if (publicPaths.includes(pathname)) return true;
  if (pathname.startsWith("/shop/")) return true;
  if (pathname.startsWith("/api/")) return true;
  if (pathname.startsWith("/_next/")) return true;
  if (pathname.includes(".")) return true; // static files
  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const sessionToken = request.cookies.get("session")?.value;

  if (!sessionToken) {
    // Determine redirect based on path
    if (pathname.startsWith("/admin")) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const session = await verifySession(sessionToken);

  if (!session) {
    // Invalid session - clear cookie and redirect
    const response = pathname.startsWith("/admin")
      ? NextResponse.redirect(new URL("/admin/login", request.url))
      : NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete("session");
    return response;
  }

  // Admin routes require admin role
  if (pathname.startsWith("/admin") && session.role !== "admin") {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // User dashboard requires user or admin role
  if (pathname.startsWith("/dashboard") && !["user", "admin"].includes(session.role)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Checkout requires authenticated user
  if (pathname.startsWith("/checkout") && !session.uid) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  // Order success requires authenticated user
  if (pathname.startsWith("/order-success") && !session.uid) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
