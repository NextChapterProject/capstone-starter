import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createNote, logout } from "@/app/actions";

// Tell Next.js NOT to try to render this page at build time. It depends on the
// signed-in user and queries the database, so it must run per-request.
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await auth();

  // Belt-and-suspenders: middleware already guards /dashboard, but we double
  // check here so the page is safe even if middleware is removed.
  if (!session?.user?.id) {
    redirect("/signin");
  }

  const notes = await prisma.note.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white">
            Your dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Signed in as {session.user.name || session.user.email}
          </p>
        </div>
        <form action={logout}>
          <button
            type="submit"
            className="rounded-lg border border-zinc-300 px-4 py-2 text-sm font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-900"
          >
            Sign out
          </button>
        </form>
      </header>

      {/* Create-note form. This posts straight to a server action. */}
      <section className="mt-10 rounded-xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
          Add a note
        </h2>
        <form action={createNote} className="mt-4 space-y-3">
          <input
            name="title"
            type="text"
            required
            placeholder="Title"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
          />
          <textarea
            name="content"
            rows={3}
            placeholder="Write something… (optional)"
            className="w-full rounded-lg border border-zinc-300 px-3 py-2 text-zinc-900 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-white"
          />
          <button
            type="submit"
            className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white transition hover:bg-indigo-500"
          >
            Save note
          </button>
        </form>
      </section>

      {/* The user's notes. */}
      <section className="mt-10">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
          Your notes
        </h2>
        {notes.length === 0 ? (
          <p className="mt-4 text-sm text-zinc-500 dark:text-zinc-400">
            No notes yet. Add your first one above.
          </p>
        ) : (
          <ul className="mt-4 space-y-3">
            {notes.map((note) => (
              <li
                key={note.id}
                className="rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <h3 className="font-medium text-zinc-900 dark:text-white">
                  {note.title}
                </h3>
                {note.content && (
                  <p className="mt-1 whitespace-pre-wrap text-sm text-zinc-600 dark:text-zinc-300">
                    {note.content}
                  </p>
                )}
                <p className="mt-2 text-xs text-zinc-400">
                  {note.createdAt.toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
