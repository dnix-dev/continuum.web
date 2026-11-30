import type { ReactNode } from "react";
import { CloseIcon } from "./icons";
import { IconButton } from "./IconButton";

/** A message with one action, held at the bottom of the screen. */
export function NoticeBar({
  message,
  action,
  onDismiss,
}: {
  /** Leave empty to hide the bar. */
  message?: string;
  action?: ReactNode;
  onDismiss: () => void;
}) {
  return (
    // The live region stays mounted so new messages are announced.
    <div
      role="status"
      className="pointer-events-none sticky bottom-[max(1rem,env(safe-area-inset-bottom))] z-10"
    >
      {message && (
        <div className="pointer-events-auto flex items-center gap-2 rounded-lg border border-border bg-raised p-2 pl-4 shadow-lg">
          <p className="min-w-0 flex-1 text-caption font-medium">{message}</p>
          {action}
          <IconButton label="Dismiss" onClick={onDismiss}>
            <CloseIcon />
          </IconButton>
        </div>
      )}
    </div>
  );
}
