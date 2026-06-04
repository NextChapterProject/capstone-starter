import type { DefaultSession } from "next-auth";

// Tell TypeScript that our session and JWT carry the user's `id`. Without this,
// `session.user.id` and `token.id` would be type errors.
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
  }
}
