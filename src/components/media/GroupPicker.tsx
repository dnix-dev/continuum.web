"use client";

import { inGroup } from "@/lib/membership";
import { useState, type RefObject } from "react";
import {
  GroupPicker as TitleList,
  type PickerRow,
} from "@/components/group/GroupPicker";
import { Button } from "@/components/ui/Button";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import type { MediaItem } from "@/types/media";

// The footer's buttons stay on one line and take a smaller size from 640px up,
// where the three of them share a row.
const FOOTER_BUTTON =
  "font-semibold whitespace-nowrap sm:px-3.5 sm:text-[13px]";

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
  const { library, groups, addToGroup, createGroup } = useLibrary();
  const [layout, setLayout] = useLayoutChoice("picker");
  const [chosen, setChosen] = useState<string[]>([]);
  const toggle = (id: string) =>
    setChosen((current) =>
      current.includes(id) ? current.filter((x) => x !== id) : [...current, id],
    );

  // Existing groups, each with its first title's cover.
  const existing: PickerRow[] = Object.entries(groups)
    .map(([id, name]) => ({
      id,
      name,
      members: library.filter((other) => inGroup(other, id)),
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

  return (
    <Modal
      title="Add to group"
      description={`Link another title to ${item.title}.`}
      size="xl"
      onClose={onClose}
      finalFocus={returnFocus}
      // A group of just this title, with no other title to pick.
      footerStart={
        <Button
          variant="soft"
          className={`${FOOTER_BUTTON} bg-transparent px-2.5 text-accent-hover hover:bg-accent-soft`}
          onClick={() => {
            createGroup(item.title, [item.id]);
            onClose();
          }}
        >
          New group with just this title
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
      <TitleList
        rows={rows}
        chosen={chosen}
        onChoose={toggle}
        multiple
        layout={layout}
        onLayout={setLayout}
        empty={<p>No groups yet. Start one with just this title.</p>}
        // Tall enough that the list scrolls only when it has more than fits.
        // The grid's tiles are wider here, so its covers are bigger too.
        listClassName="max-h-[min(560px,62dvh)] max-[640px]:max-h-[max(10rem,calc(100dvh-27rem))] grid-cols-[repeat(auto-fill,minmax(200px,1fr))] min-[641px]:max-[1024px]:grid-cols-3"
      />
    </Modal>
  );
}
