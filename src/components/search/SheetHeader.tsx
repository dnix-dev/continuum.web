import type { Ref } from "react";
import { ChevronLeftIcon, CloseIcon } from "@/components/ui/icons";

// The wider `before` layer makes each a 44px target on a phone.
export const SHEET_BUTTON =
  "relative flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[9px] bg-hover text-secondary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:size-8 max-sm:before:absolute max-sm:before:-inset-1.5 [&_svg]:size-3.5";

/** The top line of the add sheet: a way back, the title, and close. */
export function SheetHeader({
  title,
  disabled,
  onBack,
  onClose,
  closeRef,
}: {
  title: string;
  disabled: boolean;
  onBack?: () => void;
  onClose: () => void;
  closeRef?: Ref<HTMLButtonElement>;
}) {
  return (
    <div className="flex h-7 items-center justify-between gap-2 max-sm:h-8">
      {onBack && (
        <button
          type="button"
          aria-label="Back"
          disabled={disabled}
          onClick={onBack}
          className={SHEET_BUTTON}
        >
          <ChevronLeftIcon />
        </button>
      )}
      {/* With a way back, the two buttons stand alone; the name goes below. */}
      {!onBack && (
        <p className="min-w-0 flex-1 truncate text-[14px] font-bold text-primary">
          {title}
        </p>
      )}
      <button
        ref={closeRef}
        type="button"
        aria-label="Close"
        disabled={disabled}
        onClick={onClose}
        className={SHEET_BUTTON}
      >
        <CloseIcon />
      </button>
    </div>
  );
}
