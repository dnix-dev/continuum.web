"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef } from "react";
import { Button } from "@/components/ui/Button";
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

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup
          ref={popup}
          // The window itself, so no box is selected and no keyboard opens.
          initialFocus={popup}
          className="fixed top-1/2 left-1/2 z-30 flex max-h-[85dvh] w-[min(28rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto overscroll-contain rounded-lg bg-raised p-5 shadow-lg"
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
            <PosterSearch
              itemId={item.id}
              title={item.title}
              source={source}
              busy={busy}
              onChoose={(url) => void choose(url)}
            />
          )}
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
              Trimmed to poster shape. Only you can see it.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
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
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
