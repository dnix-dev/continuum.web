// Server only: never import this from a client component.
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { betterAuth } from "better-auth";
import {
  APIError,
  createAuthMiddleware,
  getSessionFromCtx,
} from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { lanAddresses } from "@/lib/lanAddresses";
import { isDemoEmail } from "@/lib/demo";
import { cleanName } from "@/lib/names";
import { db } from "./db";
import { confirmEmails, sendConfirmation, sendPasswordReset } from "./email";
import {
  confirmationsBusy,
  confirmationWait,
  resetsBusy,
  takeConfirmationSlot,
  takeResetSlot,
} from "./confirmLimit";
import { googleKeys } from "./google";

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    requireEmailVerification: confirmEmails,
    // "Forgot password?": a link that works once, for an hour. Everything signed
    // in with the old password is signed out when it is changed.
    resetPasswordTokenExpiresIn: 3600,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      // Too many to this address lately, or the plan's allowance is used up:
      // nothing is sent. The answer is the same either way, so this can't be
      // used to find out which addresses have an account.
      if (!(await takeResetSlot(user.email))) return;
      const password = await db.account.findFirst({
        where: { userId: user.id, providerId: "credential" },
        select: { id: true },
      });
      await sendPasswordReset(user, url, Boolean(password));
    },
  },
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      // Too many to this address lately: nothing is sent, and the earlier link
      // still works. Nobody is told, so this can't be used to probe addresses.
      if (!(await takeConfirmationSlot(user.email))) return;
      await sendConfirmation(user, url);
    },
    // Only when confirming is on: otherwise every sign-up, tests included,
    // would send a real email nobody needs.
    sendOnSignUp: confirmEmails,
    // Signing in before confirming sends a fresh link. Only someone with the
    // right password gets that far, so it can't be used to flood an inbox.
    sendOnSignIn: true,
    // Opening the link signs them in.
    autoSignInAfterVerification: true,
    expiresIn: 3600,
  },
  socialProviders: googleKeys ? { google: googleKeys } : {},
  // A Google sign-in must never take over a password account by email alone.
  account: {
    accountLinking: { disableImplicitLinking: true },
    // The Drive refresh token is a key to someone's backup folder: kept
    // scrambled in the database, not as plain text.
    encryptOAuthTokens: true,
  },
  // The app has no use for it, and it would let any address be set as a
  // profile picture.
  disabledPaths: ["/update-user"],
  user: {
    deleteUser: {
      enabled: true,
      // The copy in their Drive goes with the account. Never a reason to keep
      // the account: whatever can't be reached is left to Google's own settings.
      beforeDelete: async (user) => {
        try {
          // Loaded here, as that file uses this one.
          const { disconnectDrive } = await import("./driveBackup");
          await disconnectDrive(user.id);
        } catch (error) {
          console.error("Drive not cleared:", (error as Error).message);
        }
      },
    },
  },
  // Applies in production only, counted by address. The library's own limit
  // (3 tries in 10 seconds) would still let one make a thousand an hour.
  rateLimit: {
    // In the database: the live site's servers don't share memory, so counts
    // kept there would start over all the time.
    storage: "database",
    customRules: {
      "/sign-up/email": { window: 3600, max: 5 },
      // By address, like sign-ups: enough for a real mistake, not for a flood.
      "/request-password-reset": { window: 3600, max: 5 },
    },
  },
  hooks: {
    // The library lets a recent sign-in delete without a password. An account
    // that has one must always give it; the library then checks it.
    before: createAuthMiddleware(async (context) => {
      // Demo addresses are made by the server only. Its own calls carry no
      // request.
      if (
        context.path === "/sign-up/email" &&
        context.request &&
        isDemoEmail(String(context.body?.email ?? ""))
      ) {
        throw new APIError("BAD_REQUEST", { message: "Use your own email." });
      }
      // The plan's email allowance is used up: say so, rather than let someone
      // wait for a link that will not come.
      if (
        (context.path === "/sign-up/email" ||
          context.path === "/send-verification-email" ||
          context.path === "/request-password-reset") &&
        (await confirmationsBusy())
      ) {
        throw new APIError("SERVICE_UNAVAILABLE", {
          code: "EMAIL_BUSY",
          message: "Too many emails are going out right now. Try again later.",
        });
      }
      // Resets have their own share of the day's allowance.
      if (context.path === "/request-password-reset" && (await resetsBusy())) {
        throw new APIError("SERVICE_UNAVAILABLE", {
          code: "EMAIL_BUSY",
          message: "Too many emails are going out right now. Try again later.",
        });
      }
      // The resend button: refused with a reason while this address is waiting.
      if (context.path === "/send-verification-email") {
        const wait = await confirmationWait(String(context.body?.email ?? ""));
        if (wait > 0) {
          throw new APIError("TOO_MANY_REQUESTS", {
            message: `Wait ${wait} seconds before asking for another link.`,
          });
        }
      }
      if (context.path !== "/delete-user" || context.body?.password) return;
      const session = await getSessionFromCtx(context);
      if (!session) return; // Refused further on.
      const accounts = await context.context.internalAdapter.findAccounts(
        session.user.id,
      );
      if (accounts.some((account) => account.password)) {
        throw new APIError("BAD_REQUEST", {
          code: "PASSWORD_REQUIRED",
          message: "Enter your password.",
        });
      }
    }),
  },
  databaseHooks: {
    user: {
      create: {
        // The browser's limits aren't enough: check names here too.
        before: async (user, context) => {
          const name = cleanName(user.name);
          if (!name) {
            throw new APIError("BAD_REQUEST", {
              message: "Enter a name of up to 120 characters.",
            });
          }
          // Signing up can't bring a picture address; Google still can.
          const image = context?.path === "/sign-up/email" ? null : user.image;
          // Covers password and Google sign-ups alike.
          const blocked = await db.blockedEmail.findUnique({
            where: { email: user.email.toLowerCase() },
          });
          if (blocked) {
            throw new APIError("FORBIDDEN", {
              code: "EMAIL_BLOCKED",
              message: "This email can't be used.",
            });
          }
          // The demo's addresses are the server's own: nothing to confirm.
          const emailVerified = isDemoEmail(user.email) || user.emailVerified;
          return { data: { ...user, name, image, emailVerified } };
        },
      },
    },
    session: {
      create: {
        // Every way of signing in ends here.
        before: async (session) => {
          const user = await db.user.findUnique({
            where: { id: session.userId },
            select: { banned: true },
          });
          if (user?.banned) {
            throw new APIError("FORBIDDEN", {
              code: "ACCOUNT_BANNED",
              message: "This account has been blocked.",
            });
          }
        },
      },
    },
  },
  // In development, also accept sign-in from this computer's network address.
  // BETTER_AUTH_URL stays the only origin anywhere else.
  trustedOrigins:
    process.env.NODE_ENV === "development"
      ? () => lanAddresses().map((address) => `http://${address}:*`)
      : [],
  // Keep nextCookies last: it lets server code set cookies.
  plugins: [nextCookies()],
});
