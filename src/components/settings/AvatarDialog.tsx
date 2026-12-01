"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { AVATARS, avatarPath } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { useAvatarChange } from "./useAvatarChange";

/** Escape, a backdrop tap and focus are handled by Base UI. */
export function AvatarDialog({
  image,
  onClose,
}: {
  image?: string;
  onClose: () => void;
}) {
  const { busy, error, choose, upload } = useAvatarChange(onClose);
  const file = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  // A demo visitor hasn't signed up, so can't store pictures.
  const demo = user ? isDemoEmail(user.email) : false;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup
          ref={popup}
          initialFocus={popup}
          className="fixed top-1/2 left-1/2 z-30 flex max-h-[85dvh] w-[min(24rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto overscroll-contain rounded-lg bg-raised p-5 shadow-lg"
        >
          <Dialog.Title className="text-title font-semibold">
            Profile picture
          </Dialog.Title>
          {error && (
            <p role="alert" className="text-danger">
              {error}
            </p>
          )}
          <ul aria-label="Avatars" className="grid grid-cols-4 gap-3">
            {AVATARS.map(({ id, label }) => {
              const current = image === avatarPath(id);
              return (
                <li key={id} className="flex justify-center">
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={label}
                    aria-pressed={current}
                    onClick={() => void choose(id)}
                    className={cn(
                      "rounded-full border-2 p-0.5 disabled:opacity-50",
                      current ? "border-accent" : "border-transparent",
                    )}
                  >
                    {/* A small drawing of our own. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={avatarPath(id)}
                      alt=""
                      width={64}
                      height={64}
                      className="size-14 rounded-full sm:size-16"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
          {!demo && (
            <div className="flex flex-col gap-2">
              <input
                ref={file}
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => {
                  const chosen = event.target.files?.[0];
                  // So picking the same file again still counts.
                  event.target.value = "";
                  if (chosen) void upload(chosen);
                }}
              />
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => file.current?.click()}
              >
                {busy ? "Saving…" : "Upload from your device"}
              </Button>
              <p className="text-caption text-secondary">
                Trimmed to a square. Only you can see it.
              </p>
            </div>
          )}
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
            {image && (
              <Button
                variant="secondary"
                disabled={busy}
                onClick={() => void choose(null)}
              >
                Remove picture
              </Button>
            )}
            <Dialog.Close
              render={<Button variant="secondary" className="ml-auto" />}
            >
              Close
            </Dialog.Close>
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
