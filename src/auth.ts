import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/auth.config";

// NextAuth v5: a single call returns everything we need.
//   - handlers  -> wired into the API route at app/api/auth/[...nextauth]
//   - auth      -> read the session in server components / actions / middleware
//   - signIn    -> sign a user in from a server action
//   - signOut   -> sign a user out from a server action
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  // ---------------------------------------------------------------------------
  // WANT GOOGLE / GITHUB LOGIN LATER?
  // 1. `npm i @auth/prisma-adapter`
  // 2. Add the OAuth provider(s) to the `providers` array below, e.g.
  //        import Google from "next-auth/providers/google";
  //        ...providers: [Google, Credentials({ ... })]
  // 3. Add the adapter:  adapter: PrismaAdapter(prisma),
  //    (and add Auth.js's Account/Session/VerificationToken models to schema.prisma).
  // NOTE: a database adapter is NOT used here because Credentials + JWT sessions
  // don't need one. Mixing them takes a little care — see the Auth.js docs.
  // ---------------------------------------------------------------------------
  providers: [
    Credentials({
      // The shape of the fields we expect from the sign-in form.
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      // Return a user object on success, or null on failure. NEVER throw the
      // real reason (e.g. "wrong password") — that leaks information.
      async authorize(credentials) {
        const email =
          typeof credentials?.email === "string" ? credentials.email : "";
        const password =
          typeof credentials?.password === "string"
            ? credentials.password
            : "";

        if (!email || !password) return null;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user) return null;

        const passwordMatches = await bcrypt.compare(
          password,
          user.hashedPassword,
        );
        if (!passwordMatches) return null;

        // Whatever we return here becomes the `user` in the jwt callback.
        return { id: user.id, email: user.email, name: user.name };
      },
    }),
  ],
});
