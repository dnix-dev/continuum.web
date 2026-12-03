"use client";

import { useRef, useState } from "react";
import { UploadIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * A dashed box that is the whole file picker: press it, or drop an image on it.
 * What is done with the file is up to the caller.
 */
export function UploadZone({
  hint,
  busy,
  onFile,
}: {
  hint: string;
  busy: boolean;
  onFile: (file: File) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);

  return (
    <>
      <input
        ref={input}
        type="file"
        accept="image/*"
        hidden
        onChange={(event) => {
          const chosen = event.target.files?.[0];
          // So picking the same file again still counts.
          event.target.value = "";
          if (chosen) onFile(chosen);
        }}
      />
      <button
        type="button"
        disabled={busy}
        onClick={() => input.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          const dropped = event.dataTransfer.files[0];
          if (dropped?.type.startsWith("image/")) onFile(dropped);
        }}
        className={cn(
          "flex w-full items-center gap-3 rounded-lg border-[1.5px] border-dashed border-accent/30 bg-accent-soft p-4 text-left transition-colors duration-(--dur-fast) ease-(--ease) outline-none focus-visible:shadow-(--shadow-add-focus) disabled:opacity-50 motion-reduce:transition-none",
          over && "border-accent",
        )}
      >
        <span className="shrink-0 text-accent-hover [&_svg]:size-[22px]">
          <UploadIcon />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold text-accent-hover">
            {busy ? "Saving…" : "Upload from your device"}
          </span>
          <span className="block text-[0.78125rem] text-secondary">{hint}</span>
        </span>
      </button>
    </>
  );
}
