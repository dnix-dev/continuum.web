// Server only: never import this from a client component.
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { db } from "./db";
import { googleKeys } from "./google";

const MAX_NAME = 120;

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  socialProviders: googleKeys ? { google: googleKeys } : {},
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
  // It would tell anyone whether a username exists.
  disabledPaths: ["/is-username-available"],
  // Keep nextCookies last: it lets server code set cookies.
  plugins: [username(), nextCookies()],
});
