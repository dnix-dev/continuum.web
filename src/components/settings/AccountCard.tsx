"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { useState } from "react";
import { AvatarDialog } from "./AvatarDialog";
import { NameForm } from "./NameForm";

export function AccountCard() {
  const { user, signOut } = useAuth();
  const [changing, setChanging] = useState(false);
  const [renaming, setRenaming] = useState(false);
  if (!user) return null;

  return (
    <section className="rounded-lg bg-surface p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">Account</h2>
      <div className="flex items-center gap-3">
        <Avatar name={user.name} image={user.image} className="size-12" />
        <div className="min-w-0">
          <p className="truncate font-medium">{user.name}</p>
          <p className="truncate text-caption text-secondary">{user.email}</p>
        </div>
      </div>
      <div className="mt-3">
        {renaming ? (
          <NameForm name={user.name} onClose={() => setRenaming(false)} />
        ) : (
          // One line where it fits, with Log out at the far end.
          <div className="flex flex-wrap gap-1.5">
            <Button
              variant="secondary"
              className="px-2.5 text-caption"
              onClick={() => setRenaming(true)}
            >
              Change name
            </Button>
            <Button
              variant="secondary"
              className="px-2.5 text-caption"
              onClick={() => setChanging(true)}
            >
              Change picture
            </Button>
            <Button
              variant="danger"
              className="ml-auto px-2.5 text-caption"
              onClick={signOut}
            >
              Log out
            </Button>
          </div>
        )}
      </div>
      {changing && (
        <AvatarDialog image={user.image} onClose={() => setChanging(false)} />
      )}
    </section>
  );
}
