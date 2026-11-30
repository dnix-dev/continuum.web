// Creates a throwaway login for LOCAL development. Its password is far too weak
// for anything reachable by others, so it refuses to run anywhere else.
// Safe to run again: it only resets the username and password, and keeps the library.
import { existsSync } from "node:fs";
import { hashPassword } from "better-auth/crypto";

if (existsSync(".env")) process.loadEnvFile(".env");

const EMAIL = "admin@admin.local";
const PASSWORD = "admin";
const USERNAME = "admin";

const host = new URL(process.env.DATABASE_URL ?? "").hostname;
if (
  !["localhost", "127.0.0.1"].includes(host) ||
  process.env.NODE_ENV === "production"
) {
  throw new Error(`Refusing to create a weak login here (${host}).`);
}

async function main() {
  const { db } = await import("@/server/db");
  const user = await db.user.upsert({
    where: { email: EMAIL },
    update: { username: USERNAME, displayUsername: USERNAME },
    create: {
      id: "local-admin",
      email: EMAIL,
      name: "Admin",
      username: USERNAME,
      displayUsername: USERNAME,
    },
  });
  const password = await hashPassword(PASSWORD);
  await db.account.upsert({
    where: {
      providerId_accountId: { providerId: "credential", accountId: user.id },
    },
    update: { password },
    create: {
      id: `credential-${user.id}`,
      userId: user.id,
      accountId: user.id,
      providerId: "credential",
      password,
    },
  });
  console.log(`Local login ready: ${USERNAME} (or ${EMAIL}) / ${PASSWORD}`);
  await db.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
