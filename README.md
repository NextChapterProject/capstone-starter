# Capstone Starter

A ready-to-build web app for your capstone project. It already has the hard,
boring parts done for you:

- **User accounts** — sign up, sign in, sign out
- **A database** — Postgres, with an example "Notes" feature tied to each user
- **A protected dashboard** — only signed-in users can see their own data

Your job is to make it yours: rename the `Note` model to whatever your project
needs (Tasks, Recipes, Workouts, Job Applications, ...), change the look, and
build your idea on top of this foundation.

## What's inside

| Tool | What it does |
| --- | --- |
| [Next.js 16](https://nextjs.org) (App Router, TypeScript) | The web framework — pages, routing, server actions |
| [Tailwind CSS](https://tailwindcss.com) | Styling with utility classes |
| [Prisma 7](https://www.prisma.io) | Talks to the database in plain TypeScript |
| [PostgreSQL via Neon](https://neon.tech) | A free cloud database |
| [Auth.js / NextAuth](https://authjs.dev) | Sign-up / sign-in with email + password |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Safely hashes passwords |

## Before you start

You'll need:

1. **Node.js 20 or newer** — check with `node --version`.
2. **A free [Neon](https://neon.tech) account** — for your database (no credit card).
3. A code editor (VS Code) and a terminal.

## Setup (do this once)

```bash
# 1. Get the code onto your computer
git clone <your-repo-url>
cd capstone-starter

# 2. Install all the packages
npm install

# 3. Create your own environment file from the template
cp .env.example .env
```

Now open the new `.env` file and fill in three values.

**`DATABASE_URL` and `DIRECT_URL`** — your two Neon connection strings.

Prisma 7 + Neon uses **two** strings from the same Neon project:

- `DATABASE_URL` — the **pooled** connection (its host contains `-pooler`). Your
  app uses this for everyday queries.
- `DIRECT_URL` — the **direct** connection (no `-pooler`). The Prisma CLI uses
  this when it runs migrations.

To get them:

1. Go to [neon.tech](https://neon.tech) and create a free project.
2. On the project dashboard, click **Connect**.
3. Copy the **pooled** connection string into `DATABASE_URL`, and the **direct**
   connection string into `DIRECT_URL`. (Neon's Connect dialog lets you toggle
   between "Pooled connection" and "Direct connection.")
4. Make sure both end with `?sslmode=require` (Neon needs SSL).

**`AUTH_SECRET`** — a random secret that encrypts login sessions. Generate one:

```bash
npx auth secret
```

Copy the value it prints into `AUTH_SECRET` in `.env`.

Then set up the database tables and (optionally) add a demo account:

```bash
# Create the database tables from prisma/schema.prisma
npx prisma migrate dev --name init

# Optional: add a demo user (demo@example.com / password123) and a sample note
npm run db:seed
```

> **How Prisma talks to Neon (one line).** In `src/lib/prisma.ts` we wrap the
> client in a Neon **driver adapter**:
> `new PrismaNeon({ connectionString: process.env.DATABASE_URL! })`. That adapter
> is just the piece that knows how to send Prisma's queries over Neon's
> connection — you set it up once and never touch it again.

## Run it

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create an account, sign in,
and you'll land on your dashboard. If you ran the seed step, you can sign in with
**demo@example.com** / **password123**.

## How the login works (in one paragraph)

When you sign up, your password is **hashed** with bcrypt (the real password is
never stored) and a `User` row is created. When you sign in, Auth.js looks up
your user by email and checks the password against that hash. If it matches, you
get an encrypted **session cookie** (a "JWT"). On protected pages and in server
actions we call `auth()` to read that cookie and find out who you are, then only
show / save data that belongs to your user id. The `src/middleware.ts` file
bounces logged-out visitors away from `/dashboard`.

## File map

```
src/
├── auth.ts                         # Auth.js setup: providers, callbacks, exports
├── auth.config.ts                  # Edge-safe auth slice (used by middleware)
├── middleware.ts                   # Protects /dashboard
├── types/next-auth.d.ts            # Adds `user.id` to the session type
├── lib/
│   └── prisma.ts                   # The shared Prisma database client
└── app/
    ├── page.tsx                    # Landing page (/)
    ├── actions.ts                  # Server actions: signup, signin, createNote, logout
    ├── signup/                     # Sign-up page + client form
    ├── signin/                     # Sign-in page + client form
    ├── dashboard/                  # Protected page: your notes + create form
    └── api/auth/[...nextauth]/     # Auth.js request handler
src/generated/prisma/                # Prisma's generated client (auto-made; gitignored)
prisma/
├── schema.prisma                   # Your database models (User, Note)
└── seed.ts                         # Optional demo data
prisma.config.ts                    # Prisma 7 config (schema path, seed, migration URL)
.github/workflows/ci.yml            # Auto-builds on every push / PR
```

## Make it your own

The `Note` model in `prisma/schema.prisma` is just an example. To build your own
thing:

1. Rename `Note` (and its fields) to match your idea.
2. Run `npx prisma migrate dev --name my_change` to update the database.
3. Update the dashboard (`src/app/dashboard/page.tsx`) and the `createNote`
   action in `src/app/actions.ts` to match.

The important pattern to keep: every row has a `userId` linking it to the user
who owns it, and you only ever read/write rows for the currently signed-in user.

## Deploy to Vercel

1. Push your project to GitHub.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and
   import your repo.
3. In the project's **Environment Variables**, add the same variables from
   your `.env`:
   - `DATABASE_URL` — your Neon **pooled** connection string (with `?sslmode=require`)
   - `DIRECT_URL` — your Neon **direct** connection string (with `?sslmode=require`)
   - `AUTH_SECRET` — the secret from `npx auth secret`
4. Click **Deploy**.

Because the database tables are created by `prisma migrate`, run your migrations
against the production database once (locally, with the production `DATABASE_URL`
in your `.env`):

```bash
npx prisma migrate deploy
```

That's it — your capstone is live. 🎉

## Handy commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (also runs in CI) |
| `npm run lint` | Check code style (runs `eslint .` — Next 16 removed `next lint`) |
| `npx prisma studio` | Browse your database in a GUI |
| `npx prisma migrate dev` | Apply schema changes to the database |
| `npm run db:seed` | Load the demo data |
