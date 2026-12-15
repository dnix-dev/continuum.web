"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { UploadZone } from "@/components/ui/modal/UploadZone";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { AVATARS, avatarPath } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { useAvatarChange } from "./useAvatarChange";

/** What was tapped, not yet saved: an avatar, or a file with its preview. */
type Pick =
  { kind: "preset"; id: string } | { kind: "file"; file: File; url: string };

export function AvatarDialog({
  image,
  onClose,
}: {
  image?: string;
  onClose: () => void;
}) {
  const { busy, error, choose, upload } = useAvatarChange(onClose);
  const { user } = useAuth();
  // A demo visitor hasn't signed up, so can't store pictures.
  const demo = user ? isDemoEmail(user.email) : false;
  // Nothing is saved until Save is pressed.
  const [pick, setPick] = useState<Pick | null>(null);
  // The preview's address is let go when it is replaced or the window closes.
  useEffect(
    () => () => {
      if (pick?.kind === "file") URL.revokeObjectURL(pick.url);
    },
    [pick],
  );
  const save = () => {
    if (!pick) return;
    void (pick.kind === "preset" ? choose(pick.id) : upload(pick.file));
  };

  return (
    <Modal
      title="Profile picture"
      description="Pick an avatar or upload your own, then press Save."
      onClose={onClose}
      dismissible={!busy}
      footerStart={
        image && (
          <Button
            variant="soft"
            className="bg-transparent px-2.5 font-semibold text-secondary hover:bg-hover"
            disabled={busy}
            onClick={() => void choose(null)}
          >
            Remove picture
          </Button>
        )
      }
      footer={
        <>
          <Button
            variant="soft"
            className={MODAL_BUTTON}
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className={`${MODAL_BUTTON} disabled:pointer-events-none`}
            disabled={!pick || busy}
            onClick={save}
          >
            {busy ? "Saving…" : "Save"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {error && (
          <p role="alert" className="text-danger">
            {error}
          </p>
        )}
        <ul
          role="radiogroup"
          aria-label="Avatars"
          className="grid grid-cols-4 justify-items-center gap-3 p-2 sm:gap-3.5"
        >
          {AVATARS.map(({ id, label }) => {
            const current = pick
              ? pick.kind === "preset" && pick.id === id
              : image === avatarPath(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  role="radio"
                  disabled={busy}
                  aria-label={label}
                  aria-checked={current}
                  onClick={() => setPick({ kind: "preset", id })}
                  className={cn(
                    "block rounded-full outline-offset-[3px] transition-transform duration-(--dur-fast) ease-(--ease) hover:scale-105 focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-50 motion-reduce:transition-none",
                    current && "outline-[2.5px] outline-accent",
                  )}
                >
                  {/* A small drawing of our own. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatarPath(id)}
                    alt=""
                    width={64}
                    height={64}
                    className="size-14 rounded-full sm:size-[60px]"
                  />
                </button>
              </li>
            );
          })}
        </ul>
        {pick?.kind === "file" && (
          <div className="flex items-center gap-3 p-2">
            {/* A preview of the chosen file, on this device only. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={pick.url}
              alt=""
              width={56}
              height={56}
              className="size-14 shrink-0 rounded-full object-cover outline-[2.5px] outline-offset-[3px] outline-accent"
            />
            <p className="text-secondary">
              Your picture, trimmed to a square. Press Save to keep it.
            </p>
          </div>
        )}
        {!demo && (
          <UploadZone
            hint="Trimmed to a square. Only you can see it."
            busy={busy}
            onFile={(chosen) =>
              setPick({
                kind: "file",
                file: chosen,
                url: URL.createObjectURL(chosen),
              })
            }
          />
        )}
      </div>
    </Modal>
  );
}
