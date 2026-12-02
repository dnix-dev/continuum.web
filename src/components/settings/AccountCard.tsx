"use client";

import { Avatar } from "@/components/ui/Avatar";
import { PosterButton } from "@/components/media/PosterButton";
import { Button } from "@/components/ui/Button";
import { IconButton } from "@/components/ui/IconButton";
import { ChevronIcon, PencilIcon } from "@/components/ui/icons";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { useState } from "react";
import { AvatarDialog } from "./AvatarDialog";
import { DeleteAccountDialog } from "./DeleteAccountDialog";
import { NameForm } from "./NameForm";
import { PasswordForm } from "./PasswordForm";
import { useHasPassword } from "./useHasPassword";

export function AccountCard() {
  const { user, signOut } = useAuth();
  const [changing, setChanging] = useState(false);
  // Which form has taken the buttons' place.
  const [form, setForm] = useState<"name" | "password">();
  const [saved, setSaved] = useState("");
  const [deleting, setDeleting] = useState(false);
  const hasPassword = useHasPassword();
  const close = () => setForm(undefined);
  const open = (next: "name" | "password") => {
    setSaved("");
    setForm(next);
  };
  if (!user) return null;
  // Nobody knows a demo's password, and it goes by itself.
  const demo = isDemoEmail(user.email);

  return (
    <section className="rounded-lg bg-surface p-4 shadow-sm">
      <h2 className="mb-2 font-semibold">Account</h2>
      <div className="flex items-center gap-3">
        {/* The same pencil as on a title's poster. */}
        <div className="relative shrink-0">
          <Avatar name={user.name} image={user.image} className="size-14" />
          <PosterButton
            hasPoster
            label="Change picture"
            className="items-center rounded-full p-0 [&>span]:ml-0"
            onOpen={() => setChanging(true)}
          />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <p className="truncate font-medium">{user.name}</p>
            {/* Always shown: text doesn't invite a hover. */}
            <IconButton
              label="Change name"
              className="-my-2 shrink-0"
              onClick={() => open("name")}
            >
              <PencilIcon />
            </IconButton>
          </div>
          <p className="truncate text-caption text-secondary">
            {demo ? "Demo account" : user.email}
          </p>
          {!demo && user.joinedAt && (
            <p className="text-caption text-secondary">
              Member since{" "}
              <time dateTime={new Date(user.joinedAt).toISOString()}>
                {new Date(user.joinedAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </time>
            </p>
          )}
        </div>
      </div>
      {form === "name" && (
        <div className="mt-3">
          <NameForm name={user.name} onClose={close} />
        </div>
      )}
      {demo && (
        <p className="mt-3 rounded-md bg-hover px-3 py-2 text-caption text-secondary">
          This is a demo, removed after a day. To keep a library, log out and
          sign up.
        </p>
      )}
      <div className={demo ? "hidden" : "mt-3 border-t border-border pt-2"}>
        {form === "password" ? (
          <PasswordForm
            onClose={close}
            onChanged={() => {
              setSaved("Password changed.");
              close();
            }}
          />
        ) : (
          hasPassword && (
            <button
              type="button"
              onClick={() => open("password")}
              className="flex min-h-11 w-full items-center justify-between gap-2 rounded-md px-2 text-left transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover"
            >
              Change password
              <ChevronIcon />
            </button>
          )
        )}
        {hasPassword === false && (
          <p className="px-2 py-2 text-caption text-secondary">
            You sign in with Google, so your password is managed in your Google
            account.
          </p>
        )}
        <p role="status" className="px-2 text-caption text-secondary">
          {saved}
        </p>
      </div>
      <Button variant="danger" className="mt-2 w-full" onClick={signOut}>
        Log out
      </Button>
      {/* Quieter than Log out, and last, so it isn't pressed by habit. */}
      {!demo && hasPassword !== undefined && (
        <button
          type="button"
          onClick={() => setDeleting(true)}
          className="mt-2 flex min-h-11 w-full items-center justify-center rounded-md text-caption font-medium text-danger transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover"
        >
          Delete account
        </button>
      )}
      {deleting && hasPassword !== undefined && (
        <DeleteAccountDialog
          hasPassword={hasPassword}
          onClose={() => setDeleting(false)}
        />
      )}
      {changing && (
        <AvatarDialog image={user.image} onClose={() => setChanging(false)} />
      )}
    </section>
  );
}
