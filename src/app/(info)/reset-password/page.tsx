import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Choose a new password · Continuum",
  // A private link: nothing for a search to show, and the token in the address
  // must not travel to other sites.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ResetPassword({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const { token, error } = await searchParams;
  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col gap-4 rounded-lg border border-border bg-surface p-5 shadow-card sm:p-6">
      <ResetPasswordForm token={error ? undefined : token} />
    </div>
  );
}
