import { PrismaClient } from "@/generated/prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

// Prisma 7 talks to the database through a "driver adapter". For Neon we hand it
// the pooled connection string and it manages the actual network connection.
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });

// In development, Next.js hot-reloads modules constantly. Without this guard
// we'd create a brand-new PrismaClient (and a new database connection) on every
// reload, eventually exhausting the connection pool. We stash one client on the
// global object and reuse it. In production a single instance is created once.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
