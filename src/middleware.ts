import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

// Middleware runs on the Edge runtime, which can't use Prisma or bcrypt. That's
// why we initialize NextAuth here with the SLIM `authConfig` (no Credentials
// provider) — it only needs to read the JWT cookie, not query the database.
const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const isOnDashboard = req.nextUrl.pathname.startsWith("/dashboard");

  // Not signed in and trying to reach a protected page? Send them to sign in.
  if (isOnDashboard && !isLoggedIn) {
    const signInUrl = new URL("/signin", req.nextUrl.origin);
    return Response.redirect(signInUrl);
  }
});

// Only run middleware on the routes we want to protect. This keeps it off of
// static assets and the Auth.js API routes.
export const config = {
  matcher: ["/dashboard/:path*"],
};
