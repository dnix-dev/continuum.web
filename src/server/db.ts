// Server only: never import this from a client component.
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

function createClient() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");
  return new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
}

// Reuse one client across dev reloads, or connections pile up.
const globalStore = globalThis as { prisma?: PrismaClient };

export const db = globalStore.prisma ?? createClient();
if (process.env.NODE_ENV !== "production") globalStore.prisma = db;
