"use client";

import { BoldNames } from "@/components/ui/BoldNames";
import { inGroup } from "@/lib/membership";
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { Button } from "@/components/ui/Button";
import { CloseIcon, PlusIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { GroupPicker, titleMeta, type PickerRow } from "./GroupPicker";
import { useLayoutChoice } from "@/components/views/useLibraryLayout";
import { useWide } from "@/hooks/useWide";
import { looseIncludes } from "@/lib/titleMatch";
import { moviesInCollections, type Relation } from "@/lib/collectionCheck";
import type { MediaItem } from "@/types/media";
import { Marquee } from "@/components/ui/Marquee";

/** What scrolls to move an element: a scrolling parent, or else the window. */
function scrollerOf(element: HTMLElement): HTMLElement | Window {
  for (let at = element.parentElement; at; at = at.parentElement) {
    if (
      /auto|scroll/.test(getComputedStyle(at).overflowY) &&
      at.scrollHeight > at.clientHeight &&
      at !== document.body &&
      at !== document.documentElement
    ) {
      return at;
    }
  }
  return window;
}

/**
 * Adds a title you already have, or goes to search for a new one. On a wide
 * screen the panel opens where the strip was; on a phone it is a bottom sheet.
 */
export function AddToGroup({
  groupId,
  name,
}: {
  groupId: string;
  name: string;
}) {
  const { library, addToGroup } = useLibrary();
  const { showView } = useView();
  const { show } = useToast();
  const wide = useWide();
  const [layout, setLayout] = useLayoutChoice("picker");
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState<string[]>([]);
  const trigger = useRef<HTMLButtonElement>(null);
  // The panel opens at the foot of the page, so it is brought into view.
  const panel = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!open || !wide) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.current?.scrollIntoView({
      block: "nearest",
      behavior: calm ? "auto" : "smooth",
    });
  }, [open, wide]);
  // List or grid is one choice for the app, so switching it here also redraws
  // the titles above, which would carry the panel away. It is held where it was.
  const heldAt = useRef<number>(undefined);
  const switchLayout = (next: typeof layout) => {
    heldAt.current = panel.current?.getBoundingClientRect().top;
    setLayout(next);
  };
  useLayoutEffect(() => {
    const top = heldAt.current;
    heldAt.current = undefined;
    const box = panel.current;
    if (top === undefined || !box) return;
    const hold = () =>
      scrollerOf(box).scrollBy({
        top: box.getBoundingClientRect().top - top,
        behavior: "instant",
      });
    hold();
    // Once more after the browser's own adjusting.
    requestAnimationFrame(hold);
  }, [layout]);

  // Titles with no group, and this group's own (shown, but not to be picked).
  const term = query.trim().toLowerCase();
  // A movie and a collection that holds it would list the film twice: said on
  // the row, against what is in the group and what is picked so far.
  const together = library.filter(
    (item) => inGroup(item, groupId) || chosen.includes(item.id),
  );
  const relationOf = (item: MediaItem): Relation | undefined => {
    if (item.type === "movie") {
      const collections = together.filter((one) => one.type === "collection");
      const names = moviesInCollections([...collections, item]).get(item.id);
      return names && { kind: "also", names: names.join(", ") };
    }
    if (item.type !== "collection") return undefined;
    const movies = together.filter((one) => one.type === "movie");
    const held = moviesInCollections([...movies, item]);
    const titles = movies.filter((one) => held.has(one.id));
    return titles.length ? { kind: "includes", titles } : undefined;
  };
  const rows: PickerRow[] = library
    .filter((item) => !inGroup(item, groupId))
    .filter((item) => !term || looseIncludes(item.title, term))
    .map((item) => ({
      id: item.id,
      title: item.title,
      meta: titleMeta(item),
      posterUrl: item.posterUrl,
      inGroup: inGroup(item, groupId),
      type: item.type,
      relation: inGroup(item, groupId) ? undefined : relationOf(item),
    }))
    .sort((a, b) => Number(a.inGroup) - Number(b.inGroup));
  // The whole library, not just the rows shown, so a choice survives a search.
  const picked = library.filter(
    (item) => chosen.includes(item.id) && !inGroup(item, groupId),
  );
  const toggle = (id: string) =>
    setChosen((now) =>
      now.includes(id) ? now.filter((one) => one !== id) : [...now, id],
    );

  const start = () => {
    setQuery("");
    setChosen([]);
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!picked.length) return;
    addToGroup(
      groupId,
      picked.map((item) => item.id),
    );
    show({
      variant: "success",
      title: "Added to group",
      description:
        picked.length === 1 ? (
          <>
            <BoldNames names={[picked[0].title]} /> to{" "}
            <BoldNames names={[name]} />
          </>
        ) : (
          <>
            {picked.length} titles to <BoldNames names={[name]} />
          </>
        ),
    });
    close();
  };
  const addNew = () => showView({ name: "search", groupId });

  const newTitle = (
    <Button
      variant="soft"
      onClick={addNew}
      className="min-h-10 bg-transparent px-2.5 font-semibold text-accent-hover hover:bg-accent-soft [&_svg]:size-4"
    >
      <PlusIcon />
      Add a new title
    </Button>
  );
  const picker = (
    <GroupPicker
      rows={rows}
      query={query}
      onQuery={setQuery}
      chosen={chosen}
      onChoose={toggle}
      multiple
      steady
      hints
      layout={layout}
      onLayout={switchLayout}
      // One height for both, so switching doesn't move the page, and larger
      // covers than the picker's own.
      heightClassName="h-[min(520px,55dvh)]"
      listClassName={
        layout === "grid"
          ? "grid-cols-[repeat(auto-fill,minmax(150px,1fr))] max-[640px]:grid-cols-2"
          : undefined
      }
      empty={
        <>
          {query.trim() ? (
            <p>No titles match “{query.trim()}”.</p>
          ) : (
            <p>Nothing in your library to add yet.</p>
          )}
          {newTitle}
        </>
      }
    />
  );
  const cancel = (
    <Button variant="soft" className={MODAL_BUTTON} onClick={close}>
      Cancel
    </Button>
  );
  const add = (
    <Button
      type="submit"
      form={formId}
      disabled={!picked.length}
      className={`${MODAL_BUTTON} disabled:pointer-events-none`}
    >
      {picked.length > 1 ? `Add ${picked.length} titles` : "Add to group"}
    </Button>
  );

  const strip = (
    // The last item of the grid, the full width: the whole of it is the button.
    <button
      ref={trigger}
      type="button"
      onClick={start}
      className="flex min-h-18 w-full items-center justify-center gap-3.5 rounded-[20px] border-[1.5px] border-dashed border-accent/30 bg-transparent px-4 py-4 text-left transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-accent-soft focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none min-[720px]:min-h-[104px]"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-accent-soft text-accent-hover [&_svg]:size-5"
      >
        <PlusIcon />
      </span>
      <span className="min-w-0">
        <span className="block text-[15px] font-semibold text-accent-hover">
          Add to group
        </span>
        <span className="block min-w-0 text-[12.5px] text-secondary max-[480px]:hidden">
          <Marquee>Link another title to {name}</Marquee>
        </span>
      </span>
    </button>
  );

  if (open && wide) {
    return (
      <li className="col-span-full min-w-0">
        <form
          ref={panel}
          id={formId}
          role="group"
          aria-labelledby={`${formId}-title`}
          onSubmit={submit}
          onKeyDown={(event) => event.key === "Escape" && close()}
          className="animate-[panel-in_160ms_ease-out] scroll-my-4 overflow-hidden rounded-[20px] border border-border bg-surface shadow-(--shadow-panel)"
        >
          <header className="flex items-start gap-3 pt-[18px] pr-[18px] pb-3 pl-[22px]">
            <div className="min-w-0 flex-1">
              <h2
                id={`${formId}-title`}
                className="text-body leading-7 font-bold"
              >
                Add to group
              </h2>
              <p className="text-[13.5px] text-secondary">
                Link a title from your library to {name}.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-hover text-secondary transition-colors duration-(--dur-fast) outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-3.5"
            >
              <CloseIcon />
            </button>
          </header>
          <div className="px-[22px] pb-4">{picker}</div>
          <footer className="flex items-center gap-2.5 border-t border-border px-[22px] pt-3.5 pb-[18px]">
            <div className="mr-auto">{newTitle}</div>
            {cancel}
            {add}
          </footer>
        </form>
      </li>
    );
  }

  return (
    <li className="col-span-full min-w-0">
      {strip}
      {open && (
        <Modal
          title="Add to group"
          description={`Link a title to ${name}.`}
          onClose={close}
          finalFocus={trigger}
          footerStart={newTitle}
          footer={
            <>
              {cancel}
              {add}
            </>
          }
        >
          <form id={formId} onSubmit={submit}>
            {picker}
          </form>
        </Modal>
      )}
    </li>
  );
}
