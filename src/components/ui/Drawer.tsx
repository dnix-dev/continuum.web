"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";

const CLOSE_PX = 56;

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
  const start = useRef<{ x: number; y: number } | null>(null);

  const panel = useRef<HTMLDivElement>(null);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-backdrop transition-opacity duration-(--dur-base) ease-(--ease) data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          ref={panel}
          // The panel takes focus, not its first control (the logo), which
          // would open with a focus ring nobody asked for. Tab goes on to it.
          initialFocus={panel}
          className={cn(
            "outline-none focus-visible:outline-none",
            "fixed top-0 left-0 h-dvh w-(--sidebar-w) max-w-[85vw] overflow-hidden rounded-r-lg bg-glass shadow-lg backdrop-blur-glass transition-transform duration-(--dur-base) ease-(--ease) data-ending-style:-translate-x-full data-starting-style:-translate-x-full",
            className,
          )}
          onTouchStart={(e) => {
            const touch = e.touches[0];
            start.current =
              e.touches.length === 1
                ? { x: touch.clientX, y: touch.clientY }
                : null;
          }}
          onTouchMove={(e) => {
            const from = start.current;
            if (!from) return;
            const touch = e.touches[0];
            const left = from.x - touch.clientX;
            const down = Math.abs(touch.clientY - from.y);
            // Mostly sideways to the left closes it; going up or down is scrolling.
            if (down > left && down > 12) start.current = null;
            else if (left > CLOSE_PX && left > down * 2) {
              start.current = null;
              onOpenChange(false);
            }
          }}
          onTouchEnd={() => (start.current = null)}
          onTouchCancel={() => (start.current = null)}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          {children}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
