"use client";

import { useMemo, useRef, useState, type ReactNode } from "react";
import {
  GroupPicker as TitleList,
  titleMeta,
  type PickerRow,
} from "@/components/group/GroupPicker";
import { Button } from "@/components/ui/Button";
import { CloseIcon, LayersIcon, PlusIcon } from "@/components/ui/icons";
import { Marquee } from "@/components/ui/Marquee";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { searchLibrary } from "@/lib/librarySearch";

/** What the name field suggests while it is empty: it slides when too long. */
const EXAMPLE =
  "e.g. Attack on Titan, Top 10 Horror Movies, or My Favorite Movies of All Time";

const FOOTER_BUTTON =
  "font-semibold whitespace-nowrap sm:px-3.5 sm:text-[13px]";

/**
 * Starts a group from the person's own library: a name and at least one title
 * (a group with no titles would not last). Opens the new group when made.
 */
function NewGroupDialog({ onClose }: { onClose: () => void }) {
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

  const empty = library.length === 0;

  return (
    <Modal
      title="New group"
      description="Keep related titles together."
      size="xl"
      onClose={onClose}
      footerStart={
        <span aria-live="polite" className="text-[13px] text-secondary">
          {chosen.length === 0
            ? "Pick at least one title"
            : `${chosen.length} selected`}
        </span>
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
          <Button
            className={`${MODAL_BUTTON} ${FOOTER_BUTTON} disabled:pointer-events-none`}
            disabled={!ready}
            onClick={create}
          >
            Create group
          </Button>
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
            className="h-12 w-full rounded-[12px] bg-hover pr-11 pl-3.5 text-[14.5px] font-normal text-primary outline-none placeholder:text-muted focus-visible:shadow-[0_0_0_3px_var(--ring),inset_0_0_0_1px_var(--accent)] max-lg:text-base"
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
              className="pointer-events-none absolute inset-y-0 right-3.5 left-3.5 flex items-center text-[14.5px] font-normal text-muted max-lg:text-base"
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
              ? "Add a title first, then you can group it."
              : "No title matches that."}
          </p>
        }
        listClassName="max-h-[min(420px,50dvh)] max-[640px]:max-h-[max(10rem,calc(100dvh-30rem))] grid-cols-[repeat(auto-fill,minmax(200px,1fr))] min-[641px]:max-[1024px]:grid-cols-3"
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
        <h2 className="text-[16px] leading-tight font-bold tracking-[-0.01em] text-primary max-[639px]:text-[15.5px]">
          Make your own group
        </h2>
        <p className="mt-[3px] text-[13.5px] leading-[1.45] text-secondary">
          Pick titles from your library and name the group.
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
