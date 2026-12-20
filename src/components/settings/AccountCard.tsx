"use client";

import { Avatar } from "@/components/ui/Avatar";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { useState } from "react";
import { saveDisplayName } from "@/app/app/profileActions";
import { RenameDialog } from "@/components/ui/RenameDialog";
import { cleanDisplayName, MAX_DISPLAY_NAME } from "@/lib/names";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { cn } from "@/lib/cn";
import { initials } from "@/lib/initials";
import { CARD, ROW_ACTION } from "./card";
import { AvatarDialog } from "./AvatarDialog";
import { DeleteAccountDialog } from "./DeleteAccountDialog";
import { PasswordForm } from "./PasswordForm";
import { useHasPassword } from "./useHasPassword";
import { Marquee } from "@/components/ui/Marquee";
import { LOCALE } from "@/lib/locale";

export function AccountCard() {
  const { user, refreshUser } = useAuth();
  const [changing, setChanging] = useState(false);
  const [renaming, setRenaming] = useState(false);
  // The password form takes the buttons' place.
  const [form, setForm] = useState<"password">();
  const { show } = useToast();
  const [deleting, setDeleting] = useState(false);
  const hasPassword = useHasPassword();
  const close = () => setForm(undefined);
  const open = (next: "password") => {
    setForm(next);
  };
  if (!user) return null;
  // Nobody knows a demo's password, and it goes by itself.
  const demo = isDemoEmail(user.email);

  const joined = user.joinedAt ? new Date(user.joinedAt) : undefined;
  const month = joined?.toLocaleDateString(LOCALE, {
    year: "numeric",
    month: "long",
  });
  const details = demo
    ? "Demo account"
    : [user.email, month && `Member since ${month}`]
        .filter(Boolean)
        .join(" · ");

  return (
    <>
      <section
        aria-labelledby="account"
        data-tour="settings-account"
        className={CARD}
      >
        <h2 id="account" className="text-body font-bold">
          Account
        </h2>
        <p className="mt-[3px] mb-3.5 text-[0.84375rem] text-secondary">
          Your profile details.
        </p>
        {/* Row A: who you are, in one line. */}
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-3 border-t border-border py-3.5">
          {user.image ? (
            <Avatar
              name={user.name}
              image={user.image}
              className="size-[52px] rounded-[14px] max-lg:size-11"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-[52px] shrink-0 items-center justify-center rounded-[14px] bg-accent-soft text-base font-bold text-accent-hover max-lg:size-11"
            >
              {initials(user.name)}
            </span>
          )}
          <div className="min-w-0 flex-1 max-sm:basis-[calc(100%-66px)]">
            <p className="min-w-0 text-[0.9375rem] font-bold">
              <Marquee>{user.name}</Marquee>
            </p>
            <p className="mt-0.5 min-w-0 text-[0.8125rem] text-muted">
              <Marquee>{details}</Marquee>
            </p>
          </div>
          <div className="flex gap-2 max-sm:w-full [&>button]:max-sm:flex-1">
            <button
              type="button"
              onClick={() => setChanging(true)}
              className={ROW_ACTION}
            >
              Change photo
            </button>
            <button
              type="button"
              onClick={() => setRenaming(true)}
              className={ROW_ACTION}
            >
              Edit name
            </button>
          </div>
        </div>
        {demo && (
          <p className="border-t border-border py-3.5 text-caption text-secondary">
            This is a demo, removed after about 12 hours. Signing up starts an
            empty library, so download a backup first to bring this one.
          </p>
        )}
        {/* Row B: the password. */}
        {!demo && form === "password" && (
          <div className="border-t border-border py-3.5">
            <PasswordForm
              email={user.email}
              onClose={close}
              onChanged={() => {
                show({
                  variant: "success",
                  title: "Password changed",
                  description: "Your other devices were signed out.",
                });
                close();
              }}
            />
          </div>
        )}
        {!demo && form !== "password" && hasPassword && (
          <div className="flex min-h-14 items-center gap-3.5 border-t border-border max-lg:min-h-12">
            <span className="w-[110px] shrink-0 text-[0.8125rem] font-semibold text-muted max-sm:w-auto">
              Password
            </span>
            <span className="min-w-0 flex-1 text-[0.9375rem] font-semibold">
              ••••••••••
            </span>
            <button
              type="button"
              onClick={() => open("password")}
              className={ROW_ACTION}
            >
              Change password
            </button>
          </div>
        )}
        {!demo && hasPassword === false && (
          <p className="border-t border-border py-3.5 text-caption text-secondary">
            You sign in with Google, so your password is managed in your Google
            account.
          </p>
        )}
      </section>
      {/* Its own card, last, so it isn't pressed by habit. */}
      {!demo && hasPassword !== undefined && (
        <section
          aria-labelledby="delete"
          className={cn(
            CARD,
            "flex flex-col gap-4 border-pick/25 sm:flex-row sm:items-center sm:justify-between",
          )}
        >
          <div>
            <h2 id="delete" className="text-body font-bold">
              Delete account
            </h2>
            <p className="mt-[3px] text-[0.84375rem] text-secondary">
              Permanently removes your account and library. This cannot be
              undone.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setDeleting(true)}
            className="inline-flex h-12 shrink-0 items-center justify-center rounded-md bg-raised px-4 text-sm font-semibold text-danger shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--danger)_35%,transparent)] transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-danger/10 focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none sm:h-10"
          >
            Delete account
          </button>
        </section>
      )}
      {deleting && hasPassword !== undefined && (
        <DeleteAccountDialog
          hasPassword={hasPassword}
          onClose={() => setDeleting(false)}
        />
      )}
      {renaming && (
        <RenameDialog
          subject={{ kind: "account", image: user.image }}
          currentName={user.name}
          onClose={() => setRenaming(false)}
          onSubmit={async (next) => {
            if (!cleanDisplayName(next)) {
              return next.trim()
                ? `Use ${MAX_DISPLAY_NAME} characters or fewer.`
                : "Enter your name.";
            }
            try {
              if (!(await saveDisplayName(next))) throw new Error("not saved");
              await refreshUser();
              show({ variant: "success", title: "Name saved" });
              return undefined;
            } catch {
              return "Couldn't save your name. Try again.";
            }
          }}
        />
      )}
      {changing && (
        <AvatarDialog image={user.image} onClose={() => setChanging(false)} />
      )}
    </>
  );
}
