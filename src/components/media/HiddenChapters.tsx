import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/Button";
import { CloseIcon, EyeIcon, EyeOffIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

/**
 * The strip over the chapter list when a total set too low hides
 * chapters: says how many, shows them, and puts them out of sight again.
 */
export function HiddenChapters({
  shown,
  hidden,
  expanded,
  busy,
  onToggle,
  onClose,
}: {
  /** How many the set total leaves in the list. */
  shown: number;
  hidden: number;
  expanded: boolean;
  busy: boolean;
  onToggle: () => void;
  onClose: () => void;
}) {
  const total = shown + hidden;
  const one = hidden === 1;
  const Eye = expanded ? EyeIcon : EyeOffIcon;
  const strip = useRef<HTMLElement>(null);

  // An accent border when it turns up, which holds and then fades.
  useEffect(() => {
    const ring = "0 0 0 2px var(--accent), 0 0 0 6px var(--soft2)";
    strip.current?.animate(
      [
        { boxShadow: ring },
        { boxShadow: ring, offset: 0.7 },
        { boxShadow: "0 0 0 2px transparent, 0 0 0 6px transparent" },
      ],
      { duration: 3000 },
    );
  }, []);
  // Focus goes on to what follows, instead of going with the box.
  const close = () => {
    const next = [...document.querySelectorAll<HTMLElement>("button")].find(
      (button) =>
        !strip.current?.contains(button) &&
        strip.current!.compareDocumentPosition(button) &
          Node.DOCUMENT_POSITION_FOLLOWING,
    );
    next?.focus({ preventScroll: true });
    onClose();
  };

  return (
    <section
      ref={strip}
      aria-label="Hidden chapters"
      className={cn(
        "flex items-center gap-3 rounded-[16px] py-2.5 pr-2.5 pl-3 max-sm:flex-wrap",
        expanded
          ? "bg-[color-mix(in_srgb,var(--accent)_5%,var(--surface))] shadow-[inset_0_0_0_1px_var(--bord)]"
          : "bg-tint shadow-[inset_0_0_0_1px_var(--border)]",
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-[18px]"
      >
        <Eye />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13.5px] font-bold text-primary">
          {expanded ? (
            `Showing all ${total} chapters`
          ) : (
            <>
              {hidden} more {one ? "chapter" : "chapters"}
              <span className="max-sm:hidden"> {one ? "is" : "are"}</span>{" "}
              hidden
            </>
          )}
        </p>
        <p className="text-[12.5px] text-muted">
          {expanded ? (
            `Includes ${hidden} beyond your set total of ${shown}.`
          ) : (
            <>
              <span className="max-sm:hidden">
                Your total is set to {shown}, so{" "}
                {one
                  ? `chapter ${total} isn't`
                  : `chapters ${shown + 1}–${total} aren't`}{" "}
                shown.
              </span>
              <span className="sm:hidden">Total is set to {shown}.</span>
            </>
          )}
        </p>
      </div>
      <Button
        // Not `disabled`, which would drop the focus while they are fetched.
        aria-disabled={busy || undefined}
        aria-expanded={expanded}
        aria-label={expanded ? undefined : `Show all ${total} chapters`}
        onClick={() => !busy && onToggle()}
        className={cn(
          "min-h-10 shrink-0 rounded-[12px] px-4 text-[14px] font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:order-last max-sm:min-h-12 max-sm:w-full",
          expanded
            ? "bg-surface text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] hover:bg-hover"
            : "shadow-[0_6px_16px_-4px_var(--glow)]",
          busy && "opacity-50",
        )}
      >
        {expanded ? "Hide extras" : `Show all ${total}`}
      </Button>
      {expanded && (
        <button
          type="button"
          aria-label="Close"
          onClick={close}
          // The wider `before` layer makes it a 44px target.
          className="relative flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[10px] text-muted outline-none before:absolute before:-inset-1.5 hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:self-start [&_svg]:size-4"
        >
          <CloseIcon />
        </button>
      )}
    </section>
  );
}
