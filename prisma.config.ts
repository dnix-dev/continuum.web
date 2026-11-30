import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// Prisma doesn't read .env by itself.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  // Empty is fine for `prisma generate`, which doesn't connect.
  datasource: { url: process.env.DATABASE_URL ?? "" },
});
