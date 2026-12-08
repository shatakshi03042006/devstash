import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Prisma 7 no longer loads env files itself. Same precedence as Next.js.
config({ path: [".env.local", ".env"], quiet: true });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    // The CLI wants Neon's direct (unpooled) host. Not using env() here, so
    // that `prisma generate` still works when no database is configured.
    url: process.env.DIRECT_URL || process.env.DATABASE_URL,
  },
});
