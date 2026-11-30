"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";

export function AccountCard() {
  const { user, signOut } = useAuth();
  if (!user) return null;

  return (
    <section className="rounded-lg bg-surface p-4 shadow-sm">
      <h2 className="mb-3 font-semibold">Account</h2>
      <div className="flex items-center gap-3">
        <Avatar name={user.name} image={user.image} />
        <div className="min-w-0">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-caption text-secondary">{user.email}</p>
        </div>
      </div>
      <Button variant="secondary" className="mt-4 w-full" onClick={signOut}>
        Log out
      </Button>
    </section>
  );
}
