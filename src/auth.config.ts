import type { NextAuthConfig } from "next-auth";

// This is the "edge-safe" slice of the auth configuration. It contains NO
// database or Node.js-only code (no Prisma, no bcrypt), so it can run inside
// `src/middleware.ts`, which executes on the Edge runtime.
//
// The Credentials provider (which DOES need Prisma + bcrypt) lives in
// `src/auth.ts` and spreads this config in.
export const authConfig = {
  pages: {
    signIn: "/signin",
  },
  // Required for the Credentials provider: sessions are stored in an encrypted
  // JWT cookie instead of in a database.
  session: { strategy: "jwt" },
  callbacks: {
    // Put the user's id onto the token the first time they sign in...
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
      }
      return token;
    },
    // ...then copy it onto the session so `session.user.id` is available in
    // server components and server actions.
    session({ session, token }) {
      if (token.id && session.user) {
        session.user.id = token.id as string;
      }
      return session;
    },
  },
  providers: [], // Real providers are added in src/auth.ts.
} satisfies NextAuthConfig;
