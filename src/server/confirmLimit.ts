// Server only. Caps the confirmation emails sent to one address, whatever
// asked for them (signing up, the resend button, signing in before confirming).
import { db } from "./db";

const COOLDOWN_MS = 60_000;
const HOUR_MS = 3_600_000;
const HOUR_MAX = 5;
const DAY_MS = 24 * HOUR_MS;
const MONTH_MS = 30 * DAY_MS;

// Under Resend's free plan (100 a day, 3,000 a month), with room to spare.
const number = (value: string | undefined, fallback: number) =>
  Number.isFinite(Number(value)) && Number(value) > 0
    ? Number(value)
    : fallback;
const dailyCap = () => number(process.env.EMAIL_DAILY_CAP, 80);
const monthlyCap = () => number(process.env.EMAIL_MONTHLY_CAP, 2800);
// Password resets may use only part of the day's allowance, so asking for them
// over and over can never leave the sign-up emails with none.
const resetDailyCap = () => number(process.env.EMAIL_RESET_DAILY_CAP, 30);
/** Resets are kept under this prefix, so they count apart from the rest. */
const RESET = "reset:";

/** True when the whole site has sent as many emails as the plan allows. */
export async function confirmationsBusy() {
  if (!process.env.RESEND_API_KEY) return false;
  const now = Date.now();
  const [day, month] = await Promise.all([
    db.confirmationSend.count({
      where: { sentAt: { gt: new Date(now - DAY_MS) } },
    }),
    db.confirmationSend.count({
      where: { sentAt: { gt: new Date(now - MONTH_MS) } },
    }),
  ]);
  return day >= dailyCap() || month >= monthlyCap();
}

/** True when password resets have used their share of the day's allowance. */
export async function resetsBusy() {
  if (!process.env.RESEND_API_KEY) return false;
  const day = await db.confirmationSend.count({
    where: {
      email: { startsWith: RESET },
      sentAt: { gt: new Date(Date.now() - DAY_MS) },
    },
  });
  return day >= resetDailyCap();
}

const clean = (email: string) => email.trim().toLowerCase().slice(0, 254);

/** Seconds to wait before another email may go to this address; 0 when it may. */
export async function confirmationWait(email: string, now = Date.now()) {
  const address = clean(email);
  const recent = await db.confirmationSend.findMany({
    where: { email: address, sentAt: { gt: new Date(now - HOUR_MS) } },
    orderBy: { sentAt: "desc" },
    select: { sentAt: true },
  });
  const last = recent[0]?.sentAt.getTime();
  const wait: number[] = [0];
  if (last !== undefined && now - last < COOLDOWN_MS) {
    wait.push(COOLDOWN_MS - (now - last));
  }
  if (recent.length >= HOUR_MAX) {
    wait.push(recent[HOUR_MAX - 1].sentAt.getTime() + HOUR_MS - now);
  }
  return Math.ceil(Math.max(...wait) / 1000);
}

/** Takes a place for one email: false when this address has had enough. */
export async function takeConfirmationSlot(email: string) {
  return take(email);
}

/** The same for a password reset: counted apart, and with a share of its own. */
export async function takeResetSlot(email: string) {
  if (await resetsBusy()) {
    console.error("Password reset emails: today's share of the cap is used.");
    return false;
  }
  return take(`${RESET}${email}`);
}

async function take(email: string) {
  if ((await confirmationWait(email)) > 0) return false;
  if (await confirmationsBusy()) {
    console.error(
      "Confirmation emails: the plan's daily or monthly cap is reached.",
    );
    return false;
  }
  await db.confirmationSend.create({ data: { email: clean(email) } });
  // Old records are of no use.
  await db.confirmationSend.deleteMany({
    where: { sentAt: { lt: new Date(Date.now() - MONTH_MS) } },
  });
  return true;
}
