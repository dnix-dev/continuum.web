"use client";

import { Dialog } from "@base-ui/react/dialog";
import {
  useRef,
  useState,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
} from "react";
import { CloseIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { Marquee } from "@/components/ui/Marquee";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { shake } from "@/lib/shake";
import { useSheetDrag } from "./useSheetDrag";

const WIDTH = {
  sm: "sm:w-[min(25rem,calc(100vw-2rem))]",
  // A short form with a header of its own.
  form: "sm:w-[min(27.5rem,calc(100vw-2rem))]",
  // A short form: 460px.
  fields: "sm:w-[min(30rem,calc(100vw-2rem))]",
  md: "sm:w-[min(32.5rem,calc(100vw-2rem))]",
  lg: "sm:w-[min(47.5rem,calc(100vw-2rem))]",
  // For a dialog with two columns of its own.
  wide: "sm:w-[min(60rem,calc(100vw-2rem))]",
  // Four fifths of the screen, for a dialog that holds a long list.
  xl: "sm:w-[80vw]",
};

export type ModalSize = keyof typeof WIDTH;

/**
 * The one shell every dialog uses: a centred panel on a desktop, a bottom sheet
 * on a phone. A title (and an optional description) with a close button, a body
 * that scrolls on its own, and a footer that stays in view. Base UI traps
 * focus, closes on Escape and puts focus back where it was.
 *
 * Footer buttons go in DOM order secondary then primary; on a phone they stack
 * with the primary on top. `footerStart` (a text button, say) sits at the left
 * on a desktop and last on a phone.
 */
export function Modal({
  title,
  description,
  icon,
  size = "md",
  onClose,
  children,
  footer,
  footerStart,
  footerRow = false,
  media,
  alert = false,
  dismissible = true,
  onBlocked,
  guardEdits = true,
  initialFocus,
  finalFocus,
  bare = false,
  roomy = false,
  mediaFromSm = false,
  stackedFooter = false,
  footerStartOnPhone = false,
  footerStartAbove = false,
  footerLine = true,
  insetFooterLine = false,
  titleOneLine = false,
  lift = 0,
  bodyClassName,
}: {
  title: ReactNode;
  description?: ReactNode;
  /** A tile before the title, in the header. */
  icon?: ReactNode;
  size?: ModalSize;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  footerStart?: ReactNode;
  /** Keeps the footer's buttons side by side on a phone too. */
  footerRow?: boolean;
  /** A picture for the side (desktop) or top (phone) of the panel; fills its box. */
  media?: ReactNode;
  /** For a confirmation of something that can't be taken back. */
  alert?: boolean;
  /** False while something is being saved: nothing then closes it. */
  dismissible?: boolean;
  /**
   * Called when closing was tried but `dismissible` is off. The second argument
   * shakes the panel, to say it would not close; nothing shakes unless it is
   * called.
   */
  onBlocked?: (reason?: string, shake?: () => void) => void;
  /** False where the contents keep track of what is unsaved themselves. */
  guardEdits?: boolean;
  /** With a picture: a panel as tall as its content (at least the usual height), up to the screen. */
  roomy?: boolean;
  /** How far a phone's keyboard reaches up, for the sheet to sit above it. */
  lift?: number;
  /** The scrolling body's own spacing. */
  bodyClassName?: string;
  /** A long title stays on one line and slides to its end, not wrapping. */
  titleOneLine?: boolean;
  /** From 640px the hairline above the footer stops short of both edges, so it never meets the picture beside it. */
  insetFooterLine?: boolean;
  /** False drops the hairline above the footer. */
  footerLine?: boolean;
  /** The left footer button shows on a phone only; a desktop puts it elsewhere. */
  footerStartOnPhone?: boolean;
  /** On a phone the left footer content sits above the buttons, not below them. */
  footerStartAbove?: boolean;
  /** On a phone the footer's buttons stack, full width, the main one first. */
  stackedFooter?: boolean;
  /** The picture is for a desktop only; a phone's sheet has none on top. */
  mediaFromSm?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
  finalFocus?: RefObject<HTMLElement | null>;
  /** No header or close button: the title is for screen readers only. */
  bare?: boolean;
}) {
  const [open, setOpen] = useState(true);
  const popup = useRef<HTMLDivElement>(null);
  // On a touch screen focus is not put back where it was when the modal
  // closes: that is often a search box (the last thing typed in), and focusing
  // it brings the keyboard up again. Tapping a field is what should do that.
  const backToTrigger = () => !window.matchMedia("(pointer: coarse)").matches;
  const [asking, setAsking] = useState(false);
  // Set once something in the sheet has been typed or picked. Closing it
  // (the X, Escape, a tap outside or a pull down) then asks first, so a slip
  // doesn't lose it. A Cancel button of the dialog's own is a plain choice.
  const edited = useRef(false);
  const noteEdit = (event: SyntheticEvent) => {
    const target = event.target as HTMLElement;
    if (event.type === "input") {
      // Typing in a search box changes nothing that would be lost.
      if ((target as HTMLInputElement).type !== "search") edited.current = true;
    } else if (target.closest?.("[role=checkbox], [role=radio]")) {
      edited.current = true;
    }
  };
  const shakePanel = () => shake(popup.current);
  const drag = useSheetDrag(popup, () => {
    if (!dismissible) {
      onBlocked?.("drag", shakePanel);
      return false;
    }
    if (guardEdits && edited.current) {
      setAsking(true);
      return false;
    }
    onClose();
  });
  // A detail sheet has a picture; on a phone it is as tall as what it says.
  const tall = Boolean(media);
  // Over a phone's picture the handle and close button are glassy.
  const overPicture = tall && !mediaFromSm;

  return (
    <>
      {/* Closing by the X, Escape or the backdrop plays the exit first; the
          owner is told once it has finished. */}
      <Dialog.Root
        open={open}
        onOpenChange={(next, details) => {
          // Something inside, such as a confirm in place, takes this Escape.
          const target = details.event.target as Element | null;
          if (
            details.reason === "escape-key" &&
            target?.closest?.("[data-keeps-escape]")
          )
            return;
          if (!next && dismissible) {
            if (guardEdits && edited.current) setAsking(true);
            else setOpen(false);
          } else if (!next) onBlocked?.(details.reason, shakePanel);
        }}
        onOpenChangeComplete={(next) => !next && onClose()}
      >
        <Dialog.Portal>
          <Dialog.Backdrop className="fixed inset-0 z-30 bg-(--modal-scrim) backdrop-blur-[2px] transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none" />
          {/* Centres the panel without using the transform the animation needs. */}
          <div className="pointer-events-none fixed inset-0 z-30 flex items-end justify-center sm:items-center">
            <Dialog.Popup
              ref={popup}
              style={lift ? { marginBottom: lift } : undefined}
              onInput={noteEdit}
              onClick={noteEdit}
              role={alert ? "alertdialog" : "dialog"}
              aria-busy={(!dismissible && !onBlocked) || undefined}
              initialFocus={initialFocus ?? popup}
              finalFocus={finalFocus ?? backToTrigger}
              className={cn(
                "pointer-events-auto relative flex w-full flex-col overflow-hidden border border-border bg-raised outline-hidden",
                "transition-[opacity,translate,scale] duration-[180ms] ease-out data-ending-style:duration-[120ms] motion-reduce:transition-opacity",
                // A phone: a sheet from the bottom edge.
                "max-h-[92dvh] rounded-t-[24px] border-b-0 shadow-(--shadow-sheet) data-ending-style:translate-y-full data-starting-style:translate-y-full",
                // From 640px: a panel that grows into place.
                "sm:max-h-[88dvh] sm:rounded-[24px] sm:border-b sm:shadow-(--shadow-modal) sm:data-ending-style:translate-y-0 sm:data-ending-style:scale-[0.98] sm:data-starting-style:translate-y-2 sm:data-starting-style:scale-[0.98]",
                "data-ending-style:opacity-0 data-starting-style:opacity-0",
                WIDTH[size],
                tall && "max-sm:max-h-[calc(100dvh-44px)] sm:flex-row",
                tall &&
                  (roomy
                    ? "sm:h-auto sm:min-h-[min(25rem,88dvh)]"
                    : "sm:h-[min(25rem,88dvh)]"),
              )}
            >
              {media && (
                <div
                  {...(dismissible ? drag : {})}
                  className={cn(
                    "relative h-[200px] shrink-0 touch-none overflow-hidden sm:h-auto sm:w-[250px] [&>*]:size-full",
                    mediaFromSm && "max-sm:hidden sm:w-72",
                  )}
                >
                  {media}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-(image:--card-scrim) sm:hidden"
                  />
                </div>
              )}
              <div className="flex min-h-0 min-w-0 flex-1 flex-col">
                {/* The handle and the header are what a phone's sheet is pulled by. */}
                <div {...(dismissible ? drag : {})} className="touch-none">
                  <span
                    aria-hidden="true"
                    className={cn(
                      "mx-auto mt-2 block h-[5px] w-10 rounded-[3px] bg-(--sheet-handle) sm:hidden",
                      overPicture &&
                        "absolute top-0 left-1/2 z-10 -translate-x-1/2 bg-(--lightbox-btn-hover)",
                    )}
                  />
                  {bare ? (
                    <Dialog.Title className="sr-only">{title}</Dialog.Title>
                  ) : (
                    <header className="flex items-start gap-3 pt-3 pr-3.5 pb-1.5 pl-5 sm:pt-5 sm:pr-5 sm:pb-2 sm:pl-6">
                      {icon}
                      <div className="min-w-0 flex-1">
                        <Dialog.Title className="text-[1.125rem] leading-9 font-bold tracking-[-0.01em] break-words min-[1025px]:py-[0.39rem] min-[1025px]:leading-[1.3]">
                          {titleOneLine ? <Marquee>{title}</Marquee> : title}
                        </Dialog.Title>
                        {description && (
                          <Dialog.Description className="-mt-1 text-[0.84375rem] text-secondary">
                            {description}
                          </Dialog.Description>
                        )}
                      </div>
                      <Dialog.Close
                        aria-label="Close"
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-md bg-hover text-secondary transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected focus-visible:shadow-(--shadow-add-focus) [&_svg]:size-3.5",
                          // Over a phone's picture: a glassy circle.
                          overPicture &&
                            "max-sm:absolute max-sm:top-3 max-sm:right-3 max-sm:z-10 max-sm:rounded-full max-sm:bg-(--lightbox-btn) max-sm:text-(--lightbox-fg) max-sm:hover:bg-(--lightbox-btn-hover)",
                        )}
                      >
                        <CloseIcon />
                      </Dialog.Close>
                    </header>
                  )}
                </div>
                <div
                  className={cn(
                    "min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain text-[0.90625rem] leading-[1.55] text-secondary",
                    bare
                      ? "px-2.5 pt-2 pb-[calc(1.375rem+env(safe-area-inset-bottom))]"
                      : "px-5 pt-1 pb-4 sm:px-6 sm:pb-5",
                    bodyClassName,
                  )}
                >
                  {children}
                </div>
                {(footer || footerStart) && (
                  <footer
                    className={cn(
                      footerLine && "border-t border-border",
                      footerLine &&
                        insetFooterLine &&
                        "relative sm:border-t-0 sm:before:absolute sm:before:inset-x-6 sm:before:top-0 sm:before:border-t sm:before:border-border",
                      "px-5 pt-3 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:px-6",
                      // Even space above and below the buttons.
                      stackedFooter ? "sm:py-4" : "sm:pt-3.5 sm:pb-5",
                      media || footerRow
                        ? // One row: the left button, then the main one.
                          cn(
                            "flex items-center justify-end gap-2.5",
                            stackedFooter &&
                              "max-sm:flex-col-reverse max-sm:items-stretch max-sm:gap-2 [&>button]:max-sm:min-h-12 [&>button]:max-sm:w-full",
                          )
                        : "flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-2.5 [&>button]:max-sm:min-h-[46px] [&>button]:max-sm:w-full",
                    )}
                  >
                    {footerStart && (
                      <div
                        className={cn(
                          !footerRow && "sm:mr-auto",
                          !media &&
                            !footerRow &&
                            "[&>*]:max-sm:min-h-[46px] [&>*]:max-sm:w-full",
                          (media || footerRow) && "mr-auto",
                          footerStartOnPhone && "sm:hidden",
                          footerStartAbove && "max-sm:order-last",
                          // A roomy sheet's buttons stack, full width.
                          stackedFooter &&
                            "max-sm:mr-0 max-sm:w-full [&>*]:max-sm:w-full [&>*]:max-sm:justify-center",
                        )}
                      >
                        {footerStart}
                      </div>
                    )}
                    {footer}
                  </footer>
                )}
              </div>
            </Dialog.Popup>
          </div>
        </Dialog.Portal>
      </Dialog.Root>
      {asking && (
        <ConfirmDialog
          title="Discard your changes?"
          message="You have changes that aren’t saved. If you close this, they’re lost."
          confirmLabel="Discard"
          onCancel={() => setAsking(false)}
          onConfirm={() => {
            edited.current = false;
            setAsking(false);
            setOpen(false);
          }}
          confirmClassName="min-w-24"
        />
      )}
    </>
  );
}

/** Classes that make a footer Button the modal's 40px size. */
export const MODAL_BUTTON = "min-h-10 px-[18px] font-semibold";
