"use client";

import { Popover } from "@base-ui/react/popover";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import { Button } from "@/components/ui/Button";
import { CloseIcon } from "@/components/ui/icons";
import { useSheetDrag } from "@/components/ui/modal/useSheetDrag";
import { cn } from "@/lib/cn";
import { EDIT_BUTTON, KBD, SAVE_BUTTON, TitleField } from "./EntryEditor";
import { NOTE_MAX } from "./NoteEditor";
import { Poster } from "./Poster";
import { useKeyboardInset } from "./useKeyboardInset";

/**
 * Renaming a film, or writing its note, from its tile in the grid: a popover
 * under the tile, so nothing in the grid moves; a sheet on a phone. Closing it
 * any other way than Save leaves things as they were.
 */
export function FilmEditPopover({
  kind,
  entryId,
  title,
  posterUrl,
  note,
  anchor,
  onSave,
  onClose,
}: {
  kind: "rename" | "note";
  entryId: string;
  title: string;
  posterUrl?: string;
  note: string;
  /** The tile it belongs to. */
  anchor: () => Element | null;
  onSave: (value: string) => void;
  onClose: () => void;
}) {
  const rename = kind === "rename";
  const [value, setValue] = useState(rename ? title : note);
  const id = useId();
  const popup = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const drag = useSheetDrag(popup, onClose);
  const keyboard = useKeyboardInset();
  const empty = rename && !value.trim();
  const unchanged = empty || value.trim() === (rename ? title : note);

  // With no room under the tile or over it, the page moves up to make some.
  useEffect(() => {
    if (!window.matchMedia("(min-width: 720px)").matches) return;
    const tile = anchor();
    const box = tile?.getBoundingClientRect();
    const height = (popup.current?.offsetHeight ?? 0) + 20;
    if (!box || box.top > height + 64) return;
    const short = box.bottom + height - window.innerHeight;
    if (short > 0) tile?.closest("main")?.scrollBy({ top: short });
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (unchanged) return;
    onSave(value.trim());
    onClose();
  };
  const saveByKeys = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  };

  return (
    <Popover.Root open onOpenChange={(open) => !open && onClose()}>
      <Popover.Portal>
        <Popover.Backdrop className="fixed inset-0 z-30 bg-(--modal-scrim) min-[720px]:hidden" />
        <Popover.Positioner
          anchor={anchor}
          side="bottom"
          align="start"
          sideOffset={12}
          // Under the tile or over it, never beside.
          collisionAvoidance={{
            side: "flip",
            align: "shift",
            fallbackAxisSide: "none",
          }}
          collisionPadding={8}
          // The list of films is the room it has.
          collisionBoundary={anchor()?.closest("section") ?? undefined}
          style={{ "--keyboard": `${keyboard}px` } as CSSProperties}
          className="z-30 max-[720px]:fixed! max-[720px]:inset-x-0! max-[720px]:top-auto! max-[720px]:bottom-(--keyboard)! max-[720px]:transform-none!"
        >
          <Popover.Popup
            ref={popup}
            initialFocus={field}
            finalFocus={false}
            aria-labelledby={`${id}-heading`}
            className="w-full rounded-t-[24px] bg-raised px-4 pt-2.5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-(--shadow-sheet) transition-[opacity,translate] duration-(--dur-fast) outline-none data-starting-style:translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none min-[720px]:w-[380px] min-[720px]:rounded-[18px] min-[720px]:p-3.5 min-[720px]:shadow-(--shadow-popover)"
          >
            <Popover.Arrow className="data-[side=bottom]:-top-1.5 data-[side=top]:-bottom-1.5 max-[720px]:hidden">
              <span className="block size-3 rotate-45 rounded-[2px] bg-raised" />
            </Popover.Arrow>
            <div {...drag} className="touch-none">
              <span
                aria-hidden="true"
                className="mx-auto mb-3 block h-[5px] w-10 rounded-[3px] bg-(--sheet-handle) min-[720px]:hidden"
              />
              <div className="mb-3 flex items-center gap-3">
                <Poster
                  id={entryId}
                  title={title}
                  src={posterUrl}
                  className="aspect-auto h-[52px] w-9 shrink-0 rounded-sm text-caption"
                />
                <div className="min-w-0 flex-1">
                  <p id={`${id}-heading`} className="text-[15px] font-bold">
                    {rename ? "Rename movie" : note ? "Edit note" : "Add note"}
                  </p>
                  <p id={`${id}-help`} className="text-[12.5px] text-muted">
                    {rename
                      ? "Changes the name in your library only"
                      : "Only you can see notes"}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={onClose}
                  className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-[12px] bg-hover text-secondary outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-3.5"
                >
                  <CloseIcon />
                </button>
              </div>
            </div>
            <form onSubmit={submit}>
              {rename ? (
                <TitleField
                  ref={field}
                  value={value}
                  onChange={setValue}
                  invalid={empty}
                  aria-label={`New name for ${title}`}
                  aria-describedby={empty ? `${id}-error` : `${id}-help`}
                />
              ) : (
                <>
                  <textarea
                    ref={field}
                    value={value}
                    maxLength={NOTE_MAX}
                    onChange={(event) => setValue(event.target.value)}
                    onKeyDown={saveByKeys}
                    aria-label={`Note on ${title}`}
                    aria-describedby={`${id}-count`}
                    className="block h-36 w-full resize-none rounded-[13px] bg-surface px-3.5 py-3 text-[16px] ring-1 ring-border outline-none ring-inset focus:shadow-(--shadow-field-focus) focus:ring-[1.5px] focus:ring-accent min-[720px]:text-[14.5px]"
                  />
                  <p className="mt-1 flex justify-between gap-3 px-0.5 text-[12.5px] text-muted">
                    <span>Add reminders, thoughts or a related link</span>
                    <span id={`${id}-count`} className="shrink-0 tabular-nums">
                      {value.length} / {NOTE_MAX}
                    </span>
                  </p>
                </>
              )}
              {empty && (
                <p
                  id={`${id}-error`}
                  role="alert"
                  className="mt-1.5 text-[12.5px] font-medium text-danger"
                >
                  Title can&apos;t be empty.
                </p>
              )}
              <div className="mt-3 flex flex-col-reverse gap-2 min-[720px]:flex-row min-[720px]:items-center">
                <p className="mr-auto text-[12px] text-muted max-[720px]:hidden [@media(hover:none)]:hidden">
                  {rename ? (
                    <>
                      <kbd className={KBD}>Enter</kbd> to save
                    </>
                  ) : (
                    <>
                      <kbd className={KBD}>Ctrl</kbd> +{" "}
                      <kbd className={KBD}>Enter</kbd> to save
                    </>
                  )}
                </p>
                <Button
                  variant="secondary"
                  onClick={onClose}
                  className={cn(EDIT_BUTTON, "min-[720px]:ml-auto")}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={unchanged}
                  className={SAVE_BUTTON}
                >
                  {rename ? "Save" : "Save note"}
                </Button>
              </div>
            </form>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
