"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { useState } from "react";
import { AvatarDialog } from "./AvatarDialog";
import { NameForm } from "./NameForm";
import { PasswordForm } from "./PasswordForm";
import { useHasPassword } from "./useHasPassword";

export function AccountCard() {
  const { user, signOut } = useAuth();
  const [changing, setChanging] = useState(false);
  // Which form has taken the buttons' place.
  const [form, setForm] = useState<"name" | "password">();
  const [saved, setSaved] = useState("");
  const hasPassword = useHasPassword();
  const close = () => setForm(undefined);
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
        {form === "name" ? (
          <NameForm name={user.name} onClose={close} />
        ) : form === "password" ? (
          <PasswordForm
            onClose={close}
            onChanged={() => {
              setSaved("Password changed.");
              close();
            }}
          />
        ) : (
          // One line where it fits, with Log out at the far end.
          <div className="flex flex-wrap gap-1.5">
            <Button
              variant="secondary"
              className="px-2.5 text-caption"
              onClick={() => setForm("name")}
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
            {hasPassword && (
              <Button
                variant="secondary"
                className="px-2.5 text-caption"
                onClick={() => {
                  setSaved("");
                  setForm("password");
                }}
              >
                Change password
              </Button>
            )}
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
      <p role="status" className="text-caption text-secondary">
        {saved}
      </p>
      {hasPassword === false && (
        <p className="mt-2 text-caption text-secondary">
          You sign in with Google, so your password is managed in your Google
          account.
        </p>
      )}
      {changing && (
        <AvatarDialog image={user.image} onClose={() => setChanging(false)} />
      )}
    </section>
  );
}
