"use client";

import { inGroup } from "@/lib/membership";
import { useState, type FormEvent, type RefObject } from "react";
import {
  GroupPicker as TitleList,
  type PickerRow,
} from "@/components/group/GroupPicker";
import { KindChoice } from "@/components/group/KindChoice";
import { PickerTour } from "@/components/tour/PickerTour";
import { Button } from "@/components/ui/Button";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useLibrary } from "@/context/LibraryProvider";
import type { GroupKind } from "@/lib/listOrder";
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
  const { library, groups, lists, addToGroup, createGroup } = useLibrary();
  const [layout, setLayout] = useLayoutChoice("picker");
  const [chosen, setChosen] = useState<string[]>([]);
  // Naming a new group: starts as this title's name, to keep or change.
  const [naming, setNaming] = useState(false);
  const [name, setName] = useState(item.title);
  const [kind, setKind] = useState<GroupKind>("group");
  const [ranked, setRanked] = useState(true);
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
      meta: `${lists[group.id] ? "List" : "Group"} · ${group.members.length} ${group.members.length === 1 ? "title" : "titles"}`,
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
    createGroup(name.trim() || item.title, [item.id], { kind, ranked });
    onClose();
  };

  if (naming) {
    return (
      <Modal
        title={kind === "list" ? "New list" : "New group"}
        description={`${kind === "list" ? "A list" : "A group"} that starts with ${item.title}.`}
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
              onClick={() => create()}
            >
              {kind === "list" ? "Create list" : "Create group"}
            </Button>
          </>
        }
      >
        <form onSubmit={create}>
          <label className="flex flex-col gap-2 text-sm font-semibold text-primary">
            {kind === "list" ? "List name" : "Group name"}
            <input
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              onFocus={(event) => event.target.select()}
              maxLength={120}
              placeholder={item.title}
              className="h-12 rounded-[12px] bg-hover px-3.5 text-[14.5px] font-normal text-primary outline-none placeholder:text-muted focus-visible:shadow-[0_0_0_3px_var(--ring),inset_0_0_0_1px_var(--accent)] max-lg:text-base"
            />
          </label>
          <KindChoice
            kind={kind}
            onKind={setKind}
            ranked={ranked}
            onRanked={setRanked}
          />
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
      // A group of just this title, named here or kept as the title's name.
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
