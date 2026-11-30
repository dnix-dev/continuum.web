// Server only: never import this from a client component.
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";

const MAX_NAME = 120;
const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  // Google sign-in appears once both keys are set.
  socialProviders:
    GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: GOOGLE_CLIENT_ID,
            clientSecret: GOOGLE_CLIENT_SECRET,
          },
        }
      : {},
  // A Google sign-in must never take over a password account by email alone.
  account: { accountLinking: { disableImplicitLinking: true } },
  databaseHooks: {
    user: {
      create: {
        // The browser's limits aren't enough: check names here too.
        before: async (user) => {
          const name = user.name.trim();
          if (!name || name.length > MAX_NAME) {
            throw new APIError("BAD_REQUEST", {
              message: "Enter a name of up to 120 characters.",
            });
          }
          return { data: { ...user, name } };
        },
      },
    },
  },
  // Keep this last: it lets server code set cookies.
  plugins: [nextCookies()],
});
