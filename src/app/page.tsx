import Link from "next/link";
import { auth } from "@/auth";

export default async function Home() {
  // If you're already signed in we show a "Go to dashboard" button instead.
  const session = await auth();

  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-zinc-50 px-6 py-16 text-center dark:bg-black">
      <div className="max-w-xl">
        <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
          Capstone Starter
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl dark:text-white">
          Your capstone starts here.
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-zinc-600 dark:text-zinc-300">
          A ready-to-build app with accounts, a database, and a working sign-in
          flow already wired up. Clone it, make it yours, and start shipping the
          project you actually care about.
        </p>

        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          {session?.user ? (
            <Link
              href="/dashboard"
              className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-500"
            >
              Go to your dashboard
            </Link>
          ) : (
            <>
              <Link
                href="/signup"
                className="rounded-lg bg-indigo-600 px-6 py-3 font-medium text-white transition hover:bg-indigo-500"
              >
                Create an account
              </Link>
              <Link
                href="/signin"
                className="rounded-lg border border-zinc-300 px-6 py-3 font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
              >
                Sign in
              </Link>
            </>
          )}
        </div>

        <p className="mt-12 text-sm text-zinc-500 dark:text-zinc-400">
          Built with Next.js, TypeScript, Prisma, and Auth.js.
        </p>
      </div>
    </main>
  );
}
