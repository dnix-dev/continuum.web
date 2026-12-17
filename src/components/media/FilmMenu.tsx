"use client";

import { Menu } from "@base-ui/react/menu";
import {
  useImperativeHandle,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
} from "react";
import { IconButton } from "@/components/ui/IconButton";
import {
  ArrowDownIcon,
  ArrowUpIcon,
  ClockIcon,
  DoneIcon,
  FileTextIcon,
  LinkIcon,
  FilmIcon,
  FlagIcon,
  InfoIcon,
  MoreIcon,
  SkipIcon,
  TagIcon,
  TextIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { useSheetDrag } from "@/components/ui/modal/useSheetDrag";
import { cn } from "@/lib/cn";
import { Poster } from "./Poster";

const ITEM =
  "flex h-[52px] w-full cursor-pointer items-center gap-3 rounded-[12px] px-3 text-[15px] font-medium outline-none data-highlighted:bg-hover min-[720px]:h-11 min-[720px]:text-[14px] [&>svg]:size-[18px] [&>svg]:text-muted data-highlighted:[&>svg]:text-secondary";

const MOVE =
  "flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-[12px] bg-hover text-[13.5px] font-semibold outline-none data-disabled:cursor-default data-disabled:opacity-40 data-highlighted:bg-selected min-[720px]:h-10 [&_svg]:size-[18px] [&_svg]:text-secondary";

/** A tile at the top of the menu: it opens the film's note or link. */
const QUICK =
  "flex h-[52px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-hover text-[14px] font-semibold outline-none data-highlighted:bg-(--soft) focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-12 [&>svg]:size-[18px] [&>svg]:text-accent";

/** A small dot on a tile: something is saved there. */
const Saved = ({ what }: { what: string }) => (
  <>
    <span
      aria-hidden="true"
      className="size-2 shrink-0 rounded-full bg-accent"
    />
    <span className="sr-only">{what} saved</span>
  </>
);

const Line = () => <Menu.Separator className="mx-2 my-[5px] h-px bg-border" />;

/**
 * The ⋯ menu of a film's, episode's or chapter's row: where it stands, then its
 * actions in groups; what a kind of entry can't do is left out. A popover on a
 * wide screen, a sheet from the bottom on a phone.
 */
export function FilmMenu({
  entryId,
  title,
  posterUrl,
  poster = true,
  meta,
  watched,
  watchedOn,
  state,
  onStop,
  skipped = false,
  onSkip,
  onNote,
  hasNote = false,
  onLink,
  hasLink = false,
  onTag,
  tagLabel,
  onRename,
  short = false,
  onShort,
  move,
  onInfo,
  onDelete,
  triggerRef,
  openRef,
  keepFocus,
  hold,
  autoFocus,
  className,
}: {
  entryId: string;
  title: string;
  posterUrl?: string;
  /** False for an episode or chapter, which has no picture of its own. */
  poster?: boolean;
  /** "Movie · 2019", for the sheet's heading. */
  meta: string;
  watched: boolean;
  watchedOn?: string;
  /** Where it stands, when it isn't finished on a known date. */
  state: string;
  onStop?: () => void;
  skipped?: boolean;
  /** Skips the film, or unskips it; left out once it is watched. */
  onSkip?: () => void;
  /** Opens the film's note and link window on its Notes tab. */
  onNote?: () => void;
  /** Whether a note is saved, shown as a small dot on its tile. */
  hasNote?: boolean;
  /** Opens the window on its Link tab. */
  onLink?: () => void;
  /** Whether a link is saved, shown as a small dot on its tile. */
  hasLink?: boolean;
  onTag?: () => void;
  tagLabel?: string;
  onRename: () => void;
  /** Whether it is marked as a short film. */
  short?: boolean;
  onShort?: (short: boolean) => void;
  /** Left out with only one film; a side without a function is dimmed. */
  move?: { up?: () => void; down?: () => void };
  onInfo?: () => void;
  onDelete?: () => void;
  triggerRef?: Ref<HTMLButtonElement>;
  /** Opens the menu from outside: the row held down. */
  openRef?: Ref<() => void>;
  /** Return true when the chosen action moves focus somewhere itself. */
  keepFocus: () => boolean;
  /** The button can also be held and dragged to move the row. */
  hold?: {
    onPointerDown: ComponentProps<"button">["onPointerDown"];
    wasDragged: () => boolean;
    description: string;
  };
  autoFocus?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  useImperativeHandle(openRef, () => () => setOpen(true), []);
  const popup = useRef<HTMLDivElement>(null);
  const drag = useSheetDrag(popup, () => setOpen(false));

  const item = (label: string, icon: ReactNode, onSelect: () => void) => (
    <Menu.Item className={ITEM} onClick={onSelect}>
      {icon}
      {label}
    </Menu.Item>
  );
  const standing = watchedOn ? (
    <>
      Watched <b className="font-semibold text-primary">{watchedOn}</b>
    </>
  ) : (
    state
  );

  return (
    <Menu.Root
      open={open}
      onOpenChange={(next, details) => {
        // A holdable trigger opens on click, not on press.
        if (next && hold && details.reason === "trigger-press") return;
        setOpen(next);
      }}
    >
      <Menu.Trigger
        ref={triggerRef}
        render={
          <IconButton label={`Actions for ${title}`} className={className} />
        }
        autoFocus={autoFocus}
        {...(hold && {
          "aria-description": hold.description,
          onPointerDown: hold.onPointerDown,
          onContextMenu: (event) => event.preventDefault(),
          onClick: (event) => {
            // `detail` is 0 for keyboard clicks, which are never drags.
            if (!open && (event.detail === 0 || !hold.wasDragged())) {
              setOpen(true);
            }
          },
        })}
      >
        <MoreIcon />
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Backdrop className="fixed inset-0 z-30 bg-(--modal-scrim) min-[720px]:hidden" />
        <Menu.Positioner
          align="end"
          sideOffset={6}
          collisionPadding={8}
          // On a phone it leaves the button and sits on the bottom edge.
          className="z-30 max-[720px]:fixed! max-[720px]:inset-x-0! max-[720px]:top-auto! max-[720px]:bottom-0! max-[720px]:transform-none!"
        >
          <Menu.Popup
            ref={popup}
            data-hold-menu
            // Opened by a hold, so its words are not for selecting by touch.
            finalFocus={() => !keepFocus()}
            className="max-h-[85dvh] w-full overflow-y-auto overscroll-contain rounded-t-[24px] bg-raised px-3 pt-2.5 pb-[calc(1.375rem+env(safe-area-inset-bottom))] shadow-(--shadow-sheet) transition-[opacity,translate] duration-(--dur-fast) outline-none [-webkit-touch-callout:none] data-ending-style:translate-y-1 data-ending-style:opacity-0 data-starting-style:translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none max-[1024.98px]:select-none min-[720px]:max-h-(--available-height) min-[720px]:w-[304px] min-[720px]:max-w-[calc(100vw-24px)] min-[720px]:rounded-[20px] min-[720px]:p-2 min-[720px]:shadow-(--shadow-popover) [@media(hover:none)]:select-none"
          >
            <div {...drag} className="touch-none min-[720px]:hidden">
              <span
                aria-hidden="true"
                className="mx-auto mb-2 block h-[5px] w-10 rounded-[3px] bg-(--sheet-handle)"
              />
              <div className="mb-1.5 flex items-center gap-3 border-b border-border px-2 pb-2.5">
                {poster && (
                  <Poster
                    id={entryId}
                    title={title}
                    src={posterUrl}
                    className="aspect-auto h-[54px] w-9 shrink-0 rounded-sm text-caption"
                  />
                )}
                <div className="min-w-0">
                  <p className="min-w-0 text-[15px] leading-[1.25] font-bold [overflow-wrap:anywhere]">
                    {title}
                  </p>
                  <p className="text-[12.5px] text-muted">
                    {meta && `${meta} · `}
                    {standing}
                  </p>
                </div>
              </div>
            </div>
            <p className="mx-2 mb-[5px] hidden items-center gap-2 border-b border-border px-1 pt-2 pb-2.5 text-[13px] text-muted min-[720px]:flex [&_svg]:size-4">
              {watched ? <DoneIcon /> : skipped ? <SkipIcon /> : <ClockIcon />}
              <span>{standing}</span>
            </p>
            {(onStop || onSkip) && (
              <>
                {onStop && item("Set where I stopped", <FlagIcon />, onStop)}
                {onSkip &&
                  item(skipped ? "Unskip" : "Skip", <SkipIcon />, onSkip)}
                <Line />
              </>
            )}
            {(onNote || onLink) && (
              // Two tiles side by side: the note and the link of this film.
              <div className="flex gap-2 pt-1 pb-1.5">
                {onNote && (
                  <Menu.Item className={QUICK} onClick={onNote}>
                    <FileTextIcon />
                    Note
                    {hasNote && <Saved what="note" />}
                  </Menu.Item>
                )}
                {onLink && (
                  <Menu.Item className={QUICK} onClick={onLink}>
                    <LinkIcon />
                    Link
                    {hasLink && <Saved what="link" />}
                  </Menu.Item>
                )}
              </div>
            )}
            {onTag && tagLabel && item(tagLabel, <TagIcon />, onTag)}
            {item("Rename", <TextIcon />, onRename)}
            {(onShort || move) && <Line />}
            {onShort && (
              <Menu.CheckboxItem
                className={ITEM}
                checked={short}
                onCheckedChange={onShort}
                closeOnClick
              >
                <FilmIcon />
                Mark as short film
                <span
                  aria-hidden="true"
                  className={cn(
                    "ml-auto flex h-6 w-10 shrink-0 items-center rounded-full p-0.5",
                    short ? "bg-accent" : "bg-selected",
                  )}
                >
                  <span
                    className={cn(
                      "size-5 rounded-full bg-(--pill-bg-solid) shadow-sm transition-transform duration-150 motion-reduce:transition-none",
                      short && "translate-x-4",
                    )}
                  />
                </span>
              </Menu.CheckboxItem>
            )}
            {move && (
              <div className="flex gap-1.5 p-0.5">
                <Menu.Item
                  className={MOVE}
                  disabled={!move.up}
                  onClick={move.up}
                >
                  <ArrowUpIcon />
                  Move up
                </Menu.Item>
                <Menu.Item
                  className={MOVE}
                  disabled={!move.down}
                  onClick={move.down}
                >
                  <ArrowDownIcon />
                  Move down
                </Menu.Item>
              </div>
            )}
            {onInfo && (
              <>
                <Line />
                {item("More info", <InfoIcon />, onInfo)}
              </>
            )}
            {onDelete && (
              <>
                <Line />
                <Menu.Item
                  className={cn(
                    ITEM,
                    "font-semibold text-danger data-highlighted:bg-danger/10 [&>svg]:text-danger data-highlighted:[&>svg]:text-danger",
                  )}
                  onClick={onDelete}
                >
                  <TrashIcon />
                  Delete
                </Menu.Item>
              </>
            )}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
