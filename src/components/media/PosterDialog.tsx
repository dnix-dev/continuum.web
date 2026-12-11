"use client";

import { Button } from "@/components/ui/Button";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { UploadZone } from "@/components/ui/modal/UploadZone";
import { useAuth } from "@/context/AuthProvider";
import { isDemoEmail } from "@/lib/demo";
import { posterSource } from "@/lib/posters";
import type { MediaItem } from "@/types/media";
import { PosterSearch } from "./PosterSearch";
import { usePosterChange } from "./usePosterChange";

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
  const source = posterSource(item.type);
  const { user } = useAuth();
  // A demo visitor hasn't signed up, so can't store pictures.
  const demo = user ? isDemoEmail(user.email) : false;

  return (
    <Modal
      title={`Poster for ${item.title}`}
      description={source ? `Pictures from ${source}.` : undefined}
      onClose={onClose}
      dismissible={!busy}
      // Choosing a picture applies it at once, so the footer only closes.
      footerStart={
        item.ownPoster && (
          <Button
            variant="soft"
            className="bg-transparent px-2.5 font-semibold text-secondary hover:bg-hover"
            disabled={busy}
            onClick={() => void reset()}
          >
            Reset to original
          </Button>
        )
      }
      footer={
        <Button variant="soft" className={MODAL_BUTTON} onClick={onClose}>
          Close
        </Button>
      }
    >
      {error && (
        <p role="alert" className="mb-3 text-xs text-danger">
          {error}
        </p>
      )}
      {source && (
        <PosterSearch
          itemId={item.id}
          title={item.title}
          busy={busy}
          current={item.posterUrl}
          onChoose={(url) => void choose(url)}
        />
      )}
      {source && !demo && (
        <div
          role="separator"
          className="my-4 flex items-center gap-3 text-xs font-semibold text-muted before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border"
        >
          OR
        </div>
      )}
      {!demo && (
        <UploadZone
          hint="Trimmed to poster shape. Only you can see it."
          busy={busy}
          onFile={(chosen) => void upload(chosen)}
        />
      )}
    </Modal>
  );
}
