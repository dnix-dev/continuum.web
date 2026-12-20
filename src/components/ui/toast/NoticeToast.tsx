"use client";

import { useEffect, useRef } from "react";
import type { ToastInput } from "./types";
import { useToast } from "./ToastProvider";

/** What a page wants said for as long as it holds it: shown as a toast. */
export type Notice = Omit<
  ToastInput,
  "id" | "onClose" | "action" | "secondary"
> & {
  /** Runs when the action is pressed. */
  action?: { label: string; onSelect: () => void };
  secondary?: { label: string; onSelect: () => void };
  /** After the action, what to say: "Restored …". */
  then?: { title: string; description?: string };
};

/**
 * Shows a page's notice as a toast while it is set, and takes it away when it
 * is cleared. Dismissing it (or its time running out) calls `onDismiss` so the
 * page can forget it. Draws nothing itself.
 */
export function NoticeToast({
  notice,
  onDismiss,
}: {
  notice?: Notice | null;
  onDismiss: () => void;
}) {
  const { show, dismiss } = useToast();
  const forget = useRef(onDismiss);
  useEffect(() => {
    forget.current = onDismiss;
  });

  useEffect(() => {
    if (!notice) return;
    const { then, action, secondary, ...rest } = notice;
    const id = show({
      ...rest,
      secondary,
      action: action && {
        label: action.label,
        onSelect: () => {
          action.onSelect();
          if (then) show({ variant: "success", ...then });
        },
      },
      onClose: () => forget.current(),
    });
    // Replaced or cleared by the page: gone without telling it.
    return () => dismiss(id);
  }, [notice, show, dismiss]);

  return null;
}
