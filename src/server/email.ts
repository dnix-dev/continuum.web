// Server only: never import this from a client component.

// Where the app's email comes from, on a domain verified with Resend.
const FROM = process.env.EMAIL_FROM || "Continuum <noreply@ndcls.dev>";

/**
 * Whether new accounts must confirm their email first. With a Resend key, always.
 * Without one it is only on while developing, where the link is printed in the
 * terminal; a live site with no key keeps working as before rather than
 * turning everyone away.
 */
export const confirmEmails =
  // The tests sign up many accounts that need no email; the one about
  // confirming sets its own mode.
  process.env.NODE_ENV !== "test" &&
  (Boolean(process.env.RESEND_API_KEY) ||
    process.env.NODE_ENV === "development");

const escape = (text: string) =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** The confirmation link, as an email. The name is typed by the visitor. */
export async function sendConfirmation(
  user: { name: string; email: string },
  url: string,
) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    // Nothing is sent: open the link from here.
    console.info(`\nConfirm ${user.email}:\n${url}\n`);
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${key}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from: FROM,
      to: [user.email],
      subject: "Confirm your email for Continuum",
      text: `Hi ${user.name},\n\nConfirm your email to start using Continuum:\n${url}\n\nThe link works for one hour. If you didn't sign up, you can ignore this email.`,
      html: `<p>Hi ${escape(user.name)},</p><p>Confirm your email to start using Continuum:</p><p><a href="${escape(url)}">Confirm my email</a></p><p>The link works for one hour. If you didn't sign up, you can ignore this email.</p>`,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  // The reply can name the address, so it isn't passed on.
  if (!response.ok) throw new Error(`Email not sent (${response.status})`);
}

async function send(to: string, subject: string, text: string, html: string) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ from: FROM, to: [to], subject, text, html }),
    signal: AbortSignal.timeout(10_000),
  });
  // The reply can name the address, so it isn't passed on.
  if (!response.ok) throw new Error(`Email not sent (${response.status})`);
}

/**
 * The link to choose a new password. An account made with Google has no
 * password to reset, so it is told that instead, and where to sign in.
 */
export async function sendPasswordReset(
  user: { name: string; email: string },
  url: string,
  hasPassword: boolean,
) {
  if (!process.env.RESEND_API_KEY) {
    // Nothing is sent: open the link from here.
    console.info(
      hasPassword
        ? `\nReset the password of ${user.email}:\n${url}\n`
        : `\n${user.email} has no password (Google sign-in).\n`,
    );
    return;
  }
  const name = escape(user.name);
  if (!hasPassword) {
    await send(
      user.email,
      "Signing in to Continuum",
      `Hi ${user.name},\n\nSomeone asked to reset the password for this email, but your account signs in with Google and has no password. Choose "Continue with Google" on the sign-in form.\n\nIf this wasn't you, you can ignore this email.`,
      `<p>Hi ${name},</p><p>Someone asked to reset the password for this email, but your account signs in with Google and has no password. Choose &ldquo;Continue with Google&rdquo; on the sign-in form.</p><p>If this wasn't you, you can ignore this email.</p>`,
    );
    return;
  }
  await send(
    user.email,
    "Reset your Continuum password",
    `Hi ${user.name},\n\nChoose a new password for Continuum:\n${url}\n\nThe link works for one hour and once. If you didn't ask for this, you can ignore this email: your password stays as it is.`,
    `<p>Hi ${name},</p><p>Choose a new password for Continuum:</p><p><a href="${escape(url)}">Choose a new password</a></p><p>The link works for one hour and once. If you didn't ask for this, you can ignore this email: your password stays as it is.</p>`,
  );
}
