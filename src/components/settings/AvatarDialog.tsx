"use client";

import { Button } from "@/components/ui/Button";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { UploadZone } from "@/components/ui/modal/UploadZone";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { AVATARS, avatarPath } from "@/lib/avatars";
import { cn } from "@/lib/cn";
import { useAvatarChange } from "./useAvatarChange";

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

  return (
    <Modal
      title="Profile picture"
      description="Pick an avatar or upload your own."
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
        <Button className={MODAL_BUTTON} onClick={onClose}>
          Done
        </Button>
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
          className="grid grid-cols-4 justify-items-center gap-3 sm:gap-3.5"
        >
          {AVATARS.map(({ id, label }) => {
            const current = image === avatarPath(id);
            return (
              <li key={id}>
                <button
                  type="button"
                  role="radio"
                  disabled={busy}
                  aria-label={label}
                  aria-checked={current}
                  onClick={() => void choose(id)}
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
        {!demo && (
          <UploadZone
            hint="Trimmed to a square. Only you can see it."
            busy={busy}
            onFile={(chosen) => void upload(chosen)}
          />
        )}
      </div>
    </Modal>
  );
}
