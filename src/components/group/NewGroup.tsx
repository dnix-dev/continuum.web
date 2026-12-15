"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  GroupPicker as TitleList,
  titleMeta,
  type PickerRow,
} from "@/components/group/GroupPicker";
import { Button } from "@/components/ui/Button";
import {
  AlertIcon,
  CloseIcon,
  LayersIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { Tip } from "@/components/ui/tip";
import { cn } from "@/lib/cn";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { searchLibrary } from "@/lib/librarySearch";

/** "1 title" or "3 titles". */
const plural = (count: number) =>
  `${count} ${count === 1 ? "title" : "titles"}`;

/** What the name field suggests while it is empty: it slides when too long. */
const EXAMPLE = "e.g. Weekend picks or Top 10 Horror Movies";

const FOOTER_BUTTON =
  "font-semibold whitespace-nowrap sm:px-3.5 sm:text-[13px]";

/**
 * Starts a group from the person's own library: a name and at least one title
 * (a group with no titles would not last). Opens the new group when made.
 */
export function NewGroupDialog({ onClose }: { onClose: () => void }) {
  const { library, groups, createGroup } = useLibrary();
  const { showView } = useView();
  const { show } = useToast();
  const [layout, setLayout] = useLayoutChoice("picker");
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const field = useRef<HTMLInputElement>(null);

  const rows: PickerRow[] = useMemo(
    () =>
      (query.trim() ? searchLibrary(library, groups, query) : library).map(
        (item) => ({
          id: item.id,
          title: item.title,
          meta: titleMeta(item),
          posterUrl: item.posterUrl,
          inGroup: false,
          type: item.type,
        }),
      ),
    [library, groups, query],
  );
  const toggle = (id: string) =>
    setChosen((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );
  const ready = name.trim().length > 0 && chosen.length > 0;

  const create = () => {
    if (!ready) return;
    const id = createGroup(name.trim(), chosen);
    onClose();
    show({
      variant: "success",
      title: "Group created",
      description: name.trim(),
    });
    showView({ name: "group", id });
  };

  // Goes to search to add titles that are not in the library yet. With titles
  // already picked, the group is made now; with none, it is made by the first
  // title added (a group needs one).
  const addNew = () => {
    if (!name.trim()) return;
    onClose();
    if (chosen.length) {
      const id = createGroup(name.trim(), chosen);
      // The page changes, so say where the picked titles went.
      show({
        variant: "success",
        title: "Group created automatically",
        description: `${plural(chosen.length)} you picked ${chosen.length === 1 ? "is" : "are"} in it. What you add now joins it too.`,
      });
      showView({ name: "search", groupId: id });
    } else {
      showView({ name: "search", newGroup: name.trim() });
    }
  };

  const empty = library.length === 0;

  // What a disabled button is waiting for. Hovering (or tapping) one says so,
  // and lights up the part of the dialog that needs it.
  const needsName = !name.trim();
  const needsTitle = chosen.length === 0;
  const [flag, setFlag] = useState({ name: false, titles: false });
  // A tap has no "pointer leaves", so what it lit goes out by itself.
  const [tapped, setTapped] = useState(false);
  useEffect(() => {
    if (!tapped) return;
    const timer = window.setTimeout(() => {
      setFlag({ name: false, titles: false });
      setTapped(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [tapped]);
  // The wrapper catches the pointer a disabled button would swallow.
  const reasonProps = (next: { name: boolean; titles: boolean }) => ({
    onPointerEnter: () => setFlag(next),
    onPointerLeave: () => setFlag({ name: false, titles: false }),
    onClick: () => {
      setFlag(next);
      setTapped(true);
    },
  });
  const createReason =
    needsName && needsTitle
      ? "Name the group and pick a title (or add a new one) first"
      : needsName
        ? "Name the group first"
        : "Pick a title, or add a new one, first";

  return (
    <Modal
      title="New group"
      description="Keep related titles together."
      size="xl"
      onClose={onClose}
      footerStartAbove
      footerStart={
        <div className="flex min-w-0 items-center gap-2.5 max-sm:flex-wrap max-sm:justify-between">
          <Tip
            label={
              needsName
                ? "Name the group first"
                : chosen.length
                  ? `The group is created automatically, with the ${plural(chosen.length)} you picked`
                  : "Add a title that isn’t in your library yet. The group is created automatically with it"
            }
          >
            <span
              className="inline-flex"
              {...(needsName ? reasonProps({ name: true, titles: false }) : {})}
            >
              <Button
                variant="soft"
                onClick={addNew}
                disabled={needsName}
                className="min-h-10 bg-transparent px-2.5 font-semibold text-accent-hover hover:bg-accent-soft disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4"
              >
                <PlusIcon />
                Add a new title
              </Button>
            </span>
          </Tip>
          <span
            aria-live="polite"
            className={cn(
              "inline-flex items-center gap-1.5 text-[13px] text-secondary transition-colors duration-(--dur-fast)",
              flag.titles && "text-danger",
            )}
          >
            {chosen.length === 0
              ? "Pick a title, or add a new one"
              : `${chosen.length} selected, added to the group automatically`}
            {flag.titles && (
              <span aria-hidden="true" className="shrink-0 [&_svg]:size-4">
                <AlertIcon />
              </span>
            )}
          </span>
        </div>
      }
      footer={
        <>
          <Button
            variant="soft"
            className={`${MODAL_BUTTON} ${FOOTER_BUTTON}`}
            onClick={onClose}
          >
            Cancel
          </Button>
          {ready ? (
            <Button
              className={`${MODAL_BUTTON} ${FOOTER_BUTTON}`}
              onClick={create}
            >
              Create group
            </Button>
          ) : (
            <Tip label={createReason}>
              <span
                className="inline-flex max-sm:w-full"
                {...reasonProps({ name: needsName, titles: needsTitle })}
              >
                <Button
                  className={`${MODAL_BUTTON} ${FOOTER_BUTTON} pointer-events-none max-sm:min-h-[46px] max-sm:w-full`}
                  disabled
                >
                  Create group
                </Button>
              </span>
            </Tip>
          )}
        </>
      }
    >
      <label className="mb-4 flex flex-col gap-2 text-sm font-semibold text-primary">
        Group name
        <span className="relative block">
          <input
            ref={field}
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={120}
            className={cn(
              "h-12 w-full rounded-[12px] bg-hover pr-11 pl-3.5 text-[14.5px] font-normal text-primary transition-shadow duration-(--dur-fast) outline-none placeholder:text-muted focus-visible:shadow-[0_0_0_3px_var(--ring),inset_0_0_0_1px_var(--accent)] max-lg:text-base",
              flag.name &&
                "shadow-[0_0_0_4px_color-mix(in_srgb,var(--danger)_14%,transparent),0_4px_16px_color-mix(in_srgb,var(--danger)_22%,transparent)]",
            )}
          />
          {name ? (
            <button
              type="button"
              aria-label="Clear the name"
              onClick={() => {
                setName("");
                field.current?.focus();
              }}
              className="absolute top-1/2 right-3 flex size-6 -translate-y-1/2 items-center justify-center rounded-full bg-selected text-secondary transition-colors duration-150 outline-none hover:bg-border hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)] max-lg:size-7 [&_svg]:size-3"
            >
              <CloseIcon />
            </button>
          ) : (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-3.5 left-3.5 flex items-center text-[14.5px] font-normal text-muted max-[561px]:text-[13px] min-[562px]:max-lg:text-base"
            >
              <Marquee className="w-full">{EXAMPLE}</Marquee>
            </span>
          )}
        </span>
      </label>
      <TitleList
        rows={rows}
        query={query}
        onQuery={empty ? undefined : setQuery}
        chosen={chosen}
        onChoose={toggle}
        multiple
        focusSearch={false}
        layout={layout}
        onLayout={setLayout}
        empty={
          <p>
            {empty
              ? "Nothing in your library yet. Use Add a new title to start the group."
              : "No title matches that."}
          </p>
        }
        heightClassName="h-[min(420px,50dvh)] max-[640px]:h-[max(10rem,calc(100dvh-30rem))]"
        listClassName="grid-cols-[repeat(auto-fill,minmax(200px,1fr))] min-[641px]:max-[1024px]:grid-cols-3"
      />
    </Modal>
  );
}

/** A button that opens the New group dialog. */
export function NewGroupButton({
  label = "New group",
  variant = "soft",
  compact = false,
  className,
}: {
  /** Below 1024px only the plus shows (the text stays for screen readers). */
  compact?: boolean;
  /** Its text. */
  label?: ReactNode;
  variant?: "soft" | "primary" | "secondary";
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        variant={variant}
        className={className}
        onClick={() => setOpen(true)}
      >
        <PlusIcon />
        <span className={compact ? "max-lg:sr-only" : undefined}>{label}</span>
      </Button>
      {open && <NewGroupDialog onClose={() => setOpen(false)} />}
    </>
  );
}

/**
 * A dashed tile that opens the New group dialog: the first cell of the Groups
 * grid, or its first row in the list. All colours follow the accent.
 */
export function NewGroupTile({
  row = false,
  onOpen,
}: {
  row?: boolean;
  /**
   * Asked for the dialog. The page holds it, not the tile: the tile is
   * rebuilt when the list / grid choice changes, and the dialog must not go
   * with it.
   */
  onOpen: () => void;
}) {
  return (
    <button
      type="button"
      aria-label="New group"
      onClick={onOpen}
      className={cn(
        "group/new flex w-full cursor-pointer rounded-lg border-2 border-dashed border-[color-mix(in_srgb,var(--accent)_55%,var(--surface))] bg-(--soft) text-center outline-none",
        "transition-[background-color,border-color,box-shadow] duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
        "hover:border-solid hover:border-(--bord) hover:bg-(--soft2) focus-visible:shadow-[0_0_0_3px_var(--ring)]",
        row
          ? "h-[72px] items-center gap-3.5 rounded-md px-3.5 text-left"
          : "aspect-2/3 flex-col items-center justify-center gap-3 p-3",
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_8px_18px_var(--glow)]",
          row ? "size-10 [&_svg]:size-5" : "size-12 [&_svg]:size-[22px]",
        )}
      >
        <PlusIcon />
      </span>
      <span aria-hidden="true" className="min-w-0">
        <span className="block text-[14.5px] leading-snug font-bold text-(--accent-strong)">
          New group
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-[1.4] text-muted">
          Pick titles from your library or add new ones
        </span>
      </span>
    </button>
  );
}

/**
 * The call to action on the Add page's Group tab: a tinted card with the
 * button. Only the button is interactive. All colours follow the accent.
 */
export function NewGroupCard() {
  return (
    <div className="mb-6 flex items-center gap-4 rounded-[20px] bg-accent-soft py-4 pr-4 pl-[18px] shadow-[inset_0_0_0_1px_var(--accent-line)] max-[639px]:flex-wrap max-[639px]:gap-3 max-[639px]:p-3.5">
      <span
        aria-hidden="true"
        className="relative flex size-12 flex-none items-center justify-center rounded-[14px] bg-surface text-accent shadow-[0_0_0_1px_var(--accent-line),var(--shadow-sm)] [&>svg]:size-6 [&>svg]:stroke-[1.9]"
      >
        <LayersIcon />
        <span className="absolute -right-[5px] -bottom-[5px] flex size-5 items-center justify-center rounded-full bg-accent text-on-accent shadow-[0_0_0_2px_var(--surface)] [&_svg]:size-3">
          <PlusIcon />
        </span>
      </span>
      <div className="min-w-0 flex-1 max-[639px]:basis-[calc(100%-64px)]">
        <h2 className="text-[16px] leading-tight font-bold tracking-[-0.01em] text-primary max-[639px]:text-[15.5px] max-[500.98px]:text-[14px]">
          Make your own group
        </h2>
        <p className="mt-[3px] text-[13.5px] leading-[1.45] text-secondary max-[500.98px]:text-[12.5px]">
          Name it, then pick titles from your library or add new ones.
        </p>
      </div>
      <span
        aria-hidden="true"
        className="mr-1.5 hidden flex-none items-center min-[1100px]:flex"
      >
        {["-rotate-6", "rotate-1 -ml-2", "rotate-[7deg] -ml-2"].map((turn) => (
          <span
            key={turn}
            className={`h-10 w-7 rounded-[7px] border-[1.5px] border-dashed border-[color-mix(in_srgb,var(--accent)_45%,var(--surface))] bg-surface ${turn}`}
          />
        ))}
      </span>
      <NewGroupButton
        variant="primary"
        className="hover:bg-accent-strong h-11 flex-none rounded-[12px] px-[18px] text-[15px] font-semibold whitespace-nowrap shadow-(--shadow-cta-glow) focus-visible:shadow-[0_0_0_3px_var(--ring)] max-[639px]:h-12 max-[639px]:w-full"
      />
    </div>
  );
}
