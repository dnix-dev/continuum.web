"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal/Modal";

/** A code on its card. A tap or click shows it large, to scan more easily. */
export function QrPicture({ name, src }: { name: string; src: string }) {
  const [large, setLarge] = useState(false);
  return (
    <>
      <button
        type="button"
        aria-label={`Enlarge ${name} QR code`}
        aria-haspopup="dialog"
        onClick={() => setLarge(true)}
        className="w-full max-w-[280px] cursor-zoom-in rounded-md outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      >
        {/* Shown as it is: resizing a code can make it harder to scan. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" className="w-full rounded-md" />
      </button>
      {large && (
        <Modal title={name} onClose={() => setLarge(false)}>
          <div className="pb-[env(safe-area-inset-bottom)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={`${name} QR code`}
              className="mx-auto max-h-[70dvh] w-full rounded-md object-contain"
            />
          </div>
        </Modal>
      )}
    </>
  );
}
