"use client";

import { inGroupOrder } from "@/lib/group";
import { inGroup } from "@/lib/membership";
import { useRef, useState, type FormEvent, type RefObject } from "react";
import { CloseIcon } from "@/components/ui/icons";
import {
  GroupPicker as TitleList,
  type PickerRow,
} from "@/components/group/GroupPicker";
import { PickerTour } from "@/components/tour/PickerTour";
import { Marquee } from "@/components/ui/Marquee";
import { Button } from "@/components/ui/Button";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import type { MediaItem } from "@/types/media";

// The footer's buttons stay on one line and take a smaller size from 640px up,
// where the three of them share a row.
const FOOTER_BUTTON =
  "font-semibold whitespace-nowrap sm:px-3.5 sm:text-[13px]";

/** What the name field suggests while it is empty: it slides when too long. */
const EXAMPLE = "e.g. Weekend picks or Top 10 Horror Movies";

/**
 * Puts this title in an existing group, or starts a new group with just this
 * title. Only the existing groups are listed.
 */
export function GroupPicker({
  item,
  onClose,
  returnFocus,
}: {
  item: MediaItem;
  /** Closes the dialog, whether it was added to or dismissed. */
  onClose: () => void;
  /** Where focus goes once the dialog closes. */
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const { library, groups, orders, addToGroup, createGroup } = useLibrary();
  const [layout, setLayout] = useLayoutChoice("picker");
  const [chosen, setChosen] = useState<string[]>([]);
  // Naming a new group: left empty for the person to name, with examples shown.
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const toggle = (id: string) =>
    setChosen((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );

  // Existing groups, each with its first title's cover.
  const existing: PickerRow[] = Object.entries(groups)
    .map(([id, name]) => ({
      id,
      name,
      members: inGroupOrder(
        library.filter((other) => inGroup(other, id)),
        orders[id]?.order,
      ),
    }))
    .filter((group) => group.members.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((group) => ({
      id: group.id,
      title: group.name,
      meta: `Group · ${group.members.length} ${group.members.length === 1 ? "title" : "titles"}`,
      posterUrl: group.members[0].posterUrl,
      covers: group.members,
      inGroup: false,
    }));
  const rows = existing;

  const submit = () => {
    const ids = chosen.filter((id) => groups[id]);
    if (ids.length === 0) return;
    for (const id of ids) addToGroup(id, [item.id]);
    onClose();
  };

  const create = (event?: FormEvent) => {
    event?.preventDefault();
    if (!name.trim()) return;
    createGroup(name.trim(), [item.id]);
    onClose();
  };

  if (naming) {
    return (
      <Modal
        title="New group"
        description="Keep related titles together."
        size="md"
        onClose={onClose}
        finalFocus={returnFocus}
        footer={
          <>
            <Button
              variant="soft"
              className={`${MODAL_BUTTON} ${FOOTER_BUTTON}`}
              onClick={() => setNaming(false)}
            >
              Back
            </Button>
            <Button
              className={`${MODAL_BUTTON} ${FOOTER_BUTTON}`}
              disabled={!name.trim()}
              onClick={() => create()}
            >
              Create group
            </Button>
          </>
        }
      >
        <form onSubmit={create}>
          <label className="flex flex-col gap-2 text-sm font-semibold text-primary">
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
              {name && (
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
              )}
              {!name && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-3.5 left-3.5 flex items-center text-[14.5px] font-normal text-muted max-[561px]:text-[13px] min-[562px]:max-lg:text-base"
                >
                  <Marquee className="w-full">{EXAMPLE}</Marquee>
                </span>
              )}
            </span>
          </label>
          {name !== item.title && (
            <button
              type="button"
              onClick={() => setName(item.title)}
              className="mt-2 rounded-sm text-[13px] font-semibold text-accent-hover outline-none hover:underline focus-visible:shadow-[0_0_0_3px_var(--ring)]"
            >
              Use the title&apos;s name instead
            </button>
          )}
          <p className="mt-2.5 text-[13px] leading-[1.45] text-secondary">
            Once it&apos;s made, you can share it, so others can add the whole
            group to their own library.
          </p>
        </form>
      </Modal>
    );
  }

  return (
    <Modal
      title="Add to group"
      description={`Link another title to ${item.title}.`}
      size="xl"
      onClose={onClose}
      finalFocus={returnFocus}
      // A group of just this title, named here.
      footerStart={
        <Button
          variant="soft"
          data-tour="picker-new"
          className={`${MODAL_BUTTON} ${FOOTER_BUTTON} bg-accent-soft text-accent-hover hover:bg-accent/20 hover:text-accent disabled:pointer-events-none`}
          // Picking existing groups means adding to them; unpick to start a new one.
          disabled={chosen.length > 0}
          onClick={() => setNaming(true)}
        >
          New group…
        </Button>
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
            data-tour="picker-add"
            className={`${MODAL_BUTTON} ${FOOTER_BUTTON} disabled:pointer-events-none`}
            disabled={chosen.length === 0}
            onClick={submit}
          >
            {chosen.length > 1
              ? `Add to ${chosen.length} groups`
              : "Add to group"}
          </Button>
        </>
      }
    >
      <PickerTour />
      <div data-tour="picker-list">
        <TitleList
          rows={rows}
          chosen={chosen}
          onChoose={toggle}
          multiple
          layout={layout}
          onLayout={setLayout}
          empty={<p>No groups yet. Start one with this title.</p>}
          // Tall enough that the list scrolls only when it has more than fits.
          // The grid's tiles are wider here, so its covers are bigger too.
          listClassName="max-h-[min(560px,62dvh)] max-[640px]:max-h-[max(10rem,calc(100dvh-27rem))] grid-cols-[repeat(auto-fill,minmax(200px,1fr))] min-[641px]:max-[1024px]:grid-cols-3"
        />
      </div>
    </Modal>
  );
}
