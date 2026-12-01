import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma doesn't read .env by itself.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // Migrations need a direct connection; a pooled one (as Neon gives the app)
  // is set apart in DIRECT_URL. Empty is fine for `prisma generate`, which
  // doesn't connect.
  datasource: {
    url: process.env.DIRECT_URL || (process.env.DATABASE_URL ?? ""),
  },
});
