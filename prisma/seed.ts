import { PrismaClient } from "../src/generated/prisma/client.js";
import { PrismaNeon } from "@prisma/adapter-neon";
import bcrypt from "bcryptjs";

// The seed script runs outside Next.js (via `tsx`), so it can't use the `@/*`
// path alias. It connects through the same Neon driver adapter as the app.
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

// `npx prisma db seed` runs this file. It creates a demo account you can log in
// with right away, plus one example note. Safe to run more than once thanks to
// `upsert` (it won't create duplicate demo users).
async function main() {
  const hashedPassword = await bcrypt.hash("password123", 10);

  const demoUser = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "Demo User",
      hashedPassword,
      notes: {
        create: {
          title: "Welcome to your capstone starter!",
          content:
            "This is a sample note owned by the demo user. Sign in with demo@example.com / password123 to see it, then start building your own thing.",
        },
      },
    },
  });

  console.log(`Seeded demo user: ${demoUser.email} (password: password123)`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
