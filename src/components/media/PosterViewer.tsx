"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef, useState } from "react";
import { CloseIcon, PencilIcon } from "@/components/ui/icons";

const CLOSE_PX = 90;

const BUTTON =
  "absolute rounded-sm bg-raised p-2 text-primary shadow-sm transition-colors duration-(--dur-fast) ease-(--ease) hover:bg-hover";

/**
 * A poster shown as large as the screen allows, whole: the box takes the
 * picture's own shape, so nothing is cut off. 90% of the screen's height on a
 * phone, 80% from 640px. Escape, a tap outside or a pull down closes it.
 */
export function PosterViewer({
  title,
  src,
  onClose,
  onChange,
}: {
  title: string;
  src: string;
  onClose: () => void;
  /** Closes this and opens the poster choices; adds the pencil on the picture. */
  onChange?: () => void;
}) {
  // Width over height. A poster's usual 2:3 until the picture says otherwise.
  const [ratio, setRatio] = useState(2 / 3);
  // A pull downwards on the picture moves it with the finger, and closes it if
  // pulled far enough, as a phone's own gesture does.
  const [pull, setPull] = useState(0);
  const [letGo, setLetGo] = useState(false);
  const start = useRef<{ x: number; y: number } | null>(null);

  return (
    <Dialog.Root open onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-30 bg-backdrop" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2 outline-hidden">
          <Dialog.Title className="sr-only">Poster for {title}</Dialog.Title>
          <div
            // Tall as allowed, or as tall as 90% of the width allows for this shape
            // (90% of the screen across); the box then fits the picture exactly.
            style={
              {
                "--ratio": ratio,
                transform: pull ? `translateY(${pull}px)` : undefined,
                // Eased back only when let go; while pulling it just follows.
                transition: letGo ? "transform 200ms ease-out" : undefined,
              } as React.CSSProperties
            }
            onTouchStart={(e) => {
              const t = e.touches[0];
              start.current =
                e.touches.length === 1 ? { x: t.clientX, y: t.clientY } : null;
              setLetGo(false);
            }}
            onTouchMove={(e) => {
              const from = start.current;
              if (!from) return;
              const t = e.touches[0];
              const down = t.clientY - from.y;
              const across = Math.abs(t.clientX - from.x);
              // Upwards or mostly sideways isn't this gesture.
              if (down <= 0 || across > down) return setPull(0);
              setPull(down);
            }}
            onTouchEnd={() => {
              start.current = null;
              if (pull > CLOSE_PX) return onClose();
              setLetGo(true);
              setPull(0);
            }}
            onTouchCancel={() => {
              start.current = null;
              setLetGo(true);
              setPull(0);
            }}
            className="relative [aspect-ratio:var(--ratio)] h-[min(var(--room),calc((90vw)/var(--ratio)))] touch-none [--room:90dvh] sm:[--room:80dvh]"
          >
            {/* The source's own picture; sizes are theirs, so none is chosen here. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`Poster for ${title}`}
              referrerPolicy="no-referrer"
              onLoad={(e) => {
                const { naturalWidth, naturalHeight } = e.currentTarget;
                if (naturalWidth && naturalHeight)
                  setRatio(naturalWidth / naturalHeight);
              }}
              className="size-full rounded-lg object-contain shadow-lg"
            />
            <button
              type="button"
              aria-label="Close"
              title="Close"
              onClick={onClose}
              className={`${BUTTON} top-3 right-3`}
            >
              <CloseIcon />
            </button>
            {onChange && (
              <button
                type="button"
                aria-label="Change poster"
                title="Change poster"
                onClick={onChange}
                className={`${BUTTON} right-3 bottom-3`}
              >
                <PencilIcon />
              </button>
            )}
          </div>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
