"use client";

import { Dialog } from "@base-ui/react/dialog";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Slide-over from the left. Escape, backdrop tap and focus come from Base UI. */
export function Drawer({
  open,
  onOpenChange,
  title,
  className,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-backdrop transition-opacity duration-(--dur-base) ease-(--ease) data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          className={cn(
            "fixed inset-y-0 left-0 w-(--sidebar-w) max-w-[85vw] overflow-hidden rounded-r-lg bg-glass shadow-lg backdrop-blur-glass transition-transform duration-(--dur-base) ease-(--ease) data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
            className,
          )}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
