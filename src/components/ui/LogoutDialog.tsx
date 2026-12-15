"use client";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";

/** "Log out?" for the sidebar's button and the one in Settings. */
export function LogoutDialog({ onCancel }: { onCancel: () => void }) {
  const { user, signOut } = useAuth();
  // Nobody knows a demo's password, so there is no signing back in to it.
  const demo = user ? isDemoEmail(user.email) : false;

  return (
    <ConfirmDialog
      title="Log out?"
      message={
        demo
          ? "This is a demo, so you can't sign back in to it. Logging out leaves its library behind, and it is removed after about 12 hours."
          : "You'll need to sign in again to see your library."
      }
      confirmLabel="Log out"
      destructive={false}
      onConfirm={signOut}
      onCancel={onCancel}
    />
  );
}
