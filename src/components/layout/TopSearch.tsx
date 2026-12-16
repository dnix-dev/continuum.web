"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Poster } from "@/components/media/Poster";
import { CloseIcon, SearchIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { splitMatch } from "@/lib/highlight";
import { matchingRelease, searchLibrary } from "@/lib/librarySearch";
import { typeLabel } from "@/lib/mediaTypes";
import { ENTRY_STATUS_LABEL, titleStatus } from "@/lib/status";
import type { MediaItem } from "@/types/media";
import { SearchTour } from "@/components/tour/SearchTour";
import { Marquee } from "@/components/ui/Marquee";

/** A key as it is drawn on the page: a small chip with a thicker bottom edge. */
function KeyChip({ children }: { children: string }) {
  return (
    <kbd className="inline-flex min-w-5.5 items-center justify-center rounded-sm border border-b-2 border-field/40 bg-surface px-1.5 py-px font-sans text-[0.75rem] leading-4 font-semibold text-secondary">
      {children}
    </kbd>
  );
}

/**
 * The desktop's library search: your own titles only, with no requests, listed
 * under the box as you type. Press "/" anywhere to jump to it; arrow keys move
 * through the results and Enter opens one, or searches online to add.
 */
export function TopSearch() {
  const { showView } = useView();
  const { library, groups } = useLibrary();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  // Which row Enter would open: -1 for none, the last one is "Search all titles".
  const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const term = query.trim();
  const open = focused && Boolean(term);
  const matches = useMemo(
    () => (term ? searchLibrary(library, groups, term) : []),
    [library, groups, term],
  );
  const addRow = matches.length;

  // "/" from anywhere that isn't typing into something, or under a dialog.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey)
        return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName))
      )
        return;
      if (document.querySelector("[aria-modal='true']")) return;
      // Hidden below 1024px, where there is nothing to focus.
      if (!input.current || input.current.offsetParent === null) return;
      event.preventDefault();
      input.current.focus();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const done = () => {
    setQuery("");
    setActive(-1);
    setFocused(false);
    input.current?.blur();
  };
  const openTitle = (item: MediaItem) => {
    showView({ name: "media", id: item.id });
    done();
  };
  const searchOnline = () => {
    showView({ name: "search", query: term });
    done();
  };

  return (
    <div
      role="search"
      data-tour="search"
      className="group relative w-full max-w-[340px]"
      onFocus={() => setFocused(true)}
      // Moving into the results keeps them; leaving altogether closes them.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
    >
      <SearchTour />
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted transition-colors duration-150 group-focus-within:text-accent [&_svg]:size-4">
        <SearchIcon />
      </span>
      <input
        ref={input}
        type="search"
        role="combobox"
        aria-label="Search library"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={
          open && active >= 0 ? `${listId}-${active}` : undefined
        }
        placeholder="Search library"
        autoComplete="off"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setActive(-1);
          setFocused(true);
        }}
        onKeyDown={(event) => {
          const rows = addRow + 1;
          if (event.key === "Escape") {
            event.preventDefault();
            // The first Escape clears what was typed; the next leaves the box.
            if (query) {
              setQuery("");
              setActive(-1);
            } else input.current?.blur();
          } else if (event.key === "ArrowDown" && open) {
            event.preventDefault();
            setActive((now) => (now + 1) % rows);
          } else if (event.key === "ArrowUp" && open) {
            event.preventDefault();
            setActive((now) => (now <= 0 ? rows - 1 : now - 1));
          } else if (event.key === "Enter" && open) {
            event.preventDefault();
            if (active >= 0 && active < addRow) openTitle(matches[active]);
            else searchOnline();
          }
        }}
        className="h-10 w-full rounded-md border border-transparent bg-hover pr-11 pl-10 text-body text-primary transition-[background-color,border-color,box-shadow] duration-150 outline-none placeholder:text-muted hover:bg-selected focus:border-accent focus:bg-surface focus:shadow-(--shadow-field-focus) [&::-webkit-search-cancel-button]:hidden"
      />
      <div className="absolute inset-y-0 right-2 flex items-center">
        {query ? (
          <button
            type="button"
            aria-label="Clear search"
            // So the box keeps its focus, then gets it back.
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => {
              setQuery("");
              setActive(-1);
              input.current?.focus();
            }}
            className="flex size-[18px] items-center justify-center rounded-full bg-selected text-secondary transition-colors duration-150 hover:bg-border hover:text-primary [&_svg]:size-3"
          >
            <CloseIcon />
          </button>
        ) : (
          // A hint only: gone while typing, and while the box has focus.
          <span aria-hidden="true" className="flex group-focus-within:hidden">
            <KeyChip>/</KeyChip>
          </span>
        )}
      </div>
      {open && (
        <div
          // So a click on a result isn't lost to the box losing focus first.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full right-0 left-0 z-10 mt-1.5 rounded-md border border-border bg-surface p-1.5 shadow-(--shadow-pop)"
        >
          {matches.length === 0 && (
            <p role="status" className="px-2 py-2 text-caption text-secondary">
              No matches in your library
            </p>
          )}
          <ul
            id={listId}
            role="listbox"
            aria-label="Results"
            // About six rows; more scroll.
            className="max-h-[19rem] overflow-y-auto overscroll-contain"
          >
            {matches.map((item, index) => {
              const status = titleStatus(item);
              const detail = [
                matchingRelease(item, term),
                typeLabel(item.type),
                item.year,
              ]
                .filter(Boolean)
                .join(" · ");
              return (
                <li
                  key={item.id}
                  id={`${listId}-${index}`}
                  role="option"
                  aria-selected={active === index}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => openTitle(item)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-sm px-2 py-[7px]",
                    active === index && "bg-accent-soft",
                  )}
                >
                  <Poster
                    id={item.id}
                    title={item.title}
                    src={item.posterUrl}
                    className="aspect-auto h-9 w-[26px] rounded-sm text-caption"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block min-w-0 text-[0.875rem] leading-tight font-semibold">
                      <Marquee>
                        {splitMatch(item.title, term).map((piece, i) => (
                          <span
                            key={i}
                            className={piece.match ? "text-accent" : undefined}
                          >
                            {piece.text}
                          </span>
                        ))}
                      </Marquee>
                    </span>
                    <span className="block min-w-0 text-[0.75rem] text-secondary">
                      <Marquee>{detail}</Marquee>
                    </span>
                  </span>
                  {status !== "new" && (
                    <span className="shrink-0 rounded-full bg-accent-soft px-2 py-0.5 text-[0.6875rem] font-bold text-accent">
                      {ENTRY_STATUS_LABEL[status]}
                    </span>
                  )}
                </li>
              );
            })}
            <li
              id={`${listId}-${addRow}`}
              role="option"
              aria-selected={active === addRow}
              onMouseEnter={() => setActive(addRow)}
              onClick={searchOnline}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-3 rounded-sm px-2 py-2 text-[0.8125rem] text-secondary",
                active === addRow && "bg-accent-soft",
              )}
            >
              Search all titles to add
              <KeyChip>Enter</KeyChip>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
