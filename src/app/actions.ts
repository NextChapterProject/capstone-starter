"use server";

import { redirect } from "next/navigation";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { auth, signIn, signOut } from "@/auth";

// Shape of what our forms get back. `error` is shown to the user; on success we
// redirect, so the form never sees a "success" object.
export type FormState = { error?: string };

// ---------------------------------------------------------------------------
// SIGN UP: validate -> hash password -> create user -> sign them in.
// ---------------------------------------------------------------------------
export async function signup(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { error: "Email and password are required." };
  }
  if (password.length < 8) {
    return { error: "Password must be at least 8 characters." };
  }

  // Is this email already taken?
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: "An account with that email already exists." };
  }

  // Hash the password before storing. The "10" is the salt cost (work factor).
  const hashedPassword = await bcrypt.hash(password, 10);

  await prisma.user.create({
    data: {
      email,
      name: name || null,
      hashedPassword,
    },
  });

  // Log the brand-new user straight in. `redirectTo` sends them to the
  // dashboard once the session cookie is set.
  await signIn("credentials", {
    email,
    password,
    redirectTo: "/dashboard",
  });

  // `signIn` throws a redirect on success, so this line is effectively
  // unreachable — it's here to satisfy TypeScript's return type.
  return {};
}

// ---------------------------------------------------------------------------
// SIGN IN: hand the credentials to Auth.js and let it verify them.
// ---------------------------------------------------------------------------
export async function authenticate(
  _prevState: FormState,
  formData: FormData,
): Promise<FormState> {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const password = String(formData.get("password") ?? "");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
    return {};
  } catch (error) {
    // Auth.js throws a special redirect error on SUCCESS — we must re-throw it
    // so Next.js can perform the redirect. Any OTHER error means bad creds.
    if (isRedirectError(error)) {
      throw error;
    }
    return { error: "Invalid email or password." };
  }
}

// Next.js signals a redirect by throwing an error whose `digest` starts with
// "NEXT_REDIRECT". We let those bubble up instead of treating them as failures.
function isRedirectError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "digest" in error &&
    typeof (error as { digest?: unknown }).digest === "string" &&
    (error as { digest: string }).digest.startsWith("NEXT_REDIRECT")
  );
}

// ---------------------------------------------------------------------------
// CREATE NOTE: the example "owned data" write. Requires a logged-in user.
// ---------------------------------------------------------------------------
export async function createNote(formData: FormData): Promise<void> {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/signin");
  }

  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  if (!title) return;

  await prisma.note.create({
    data: {
      title,
      content: content || null,
      userId: session.user.id,
    },
  });

  // Re-render the dashboard so the new note shows up immediately.
  redirect("/dashboard");
}

// ---------------------------------------------------------------------------
// SIGN OUT.
// ---------------------------------------------------------------------------
export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
