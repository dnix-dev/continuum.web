"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { posterSource } from "@/lib/posters";
import type { MediaItem } from "@/types/media";
import { PosterSearch } from "./PosterSearch";
import { usePosterChange } from "./usePosterChange";

/** Escape, a backdrop tap and focus are handled by Base UI. */
export function PosterDialog({
  item,
  onClose,
}: {
  item: MediaItem;
  onClose: () => void;
}) {
  const { busy, error, upload, choose, reset } = usePosterChange(
    item.id,
    onClose,
  );
  const file = useRef<HTMLInputElement>(null);
  const popup = useRef<HTMLDivElement>(null);
  const source = posterSource(item.type);
  const { user } = useAuth();
  // A demo visitor hasn't signed up, so can't store pictures.
  const demo = user ? isDemoEmail(user.email) : false;

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup
          ref={popup}
          // The window itself, so no box is selected and no keyboard opens.
          initialFocus={popup}
          // As large as the screen allows, so the pictures can be judged: 90% of the
          // width and height of a phone, and up to 56rem wide beyond. Only
          // they scroll; the buttons stay in reach.
          className="fixed top-1/2 left-1/2 z-30 flex max-h-[90dvh] w-[90vw] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 rounded-lg bg-raised p-4 shadow-lg outline-hidden sm:w-[min(56rem,calc(100vw-1rem))] sm:p-6"
        >
          <Dialog.Title className="text-title font-semibold break-words">
            Poster for {item.title}
          </Dialog.Title>
          {error && (
            <p role="alert" className="text-danger">
              {error}
            </p>
          )}
          {source && (
            // Room around the edge, so focus rings aren't clipped.
            <div className="-m-1 min-h-0 overflow-y-auto overscroll-contain p-1">
              <PosterSearch
                itemId={item.id}
                title={item.title}
                source={source}
                busy={busy}
                current={item.posterUrl}
                onChoose={(url) => void choose(url)}
              />
            </div>
          )}
          <div className="flex shrink-0 flex-col gap-2 border-t border-border pt-4">
            <div className="flex flex-wrap items-center gap-2">
              {!demo && (
                <>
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
                </>
              )}
              {item.ownPoster && (
                <Button
                  variant="secondary"
                  disabled={busy}
                  onClick={() => void reset()}
                >
                  Reset to original
                </Button>
              )}
              <Dialog.Close
                render={<Button variant="secondary" className="ml-auto" />}
              >
                Close
              </Dialog.Close>
            </div>
            {!demo && (
              <p className="text-caption text-secondary">
                Uploads are trimmed to poster shape. Only you can see them.
              </p>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
