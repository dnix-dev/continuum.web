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
