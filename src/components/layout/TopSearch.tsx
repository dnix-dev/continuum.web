"use client";

import { useRef, useState } from "react";
import { SearchIcon } from "@/components/ui/icons";
import { Input } from "@/components/ui/Input";
import { useView } from "@/context/ViewProvider";
import { LibraryList } from "./LibraryList";

/**
 * The desktop's library search: your own titles only, with no requests, listed
 * under the box as you type.
 */
export function TopSearch() {
  const { showView } = useView();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const term = query.trim();
  const open = focused && Boolean(term);

  const done = () => {
    setQuery("");
    setFocused(false);
    input.current?.blur();
  };

  return (
    <div
      role="search"
      className="relative w-full max-w-sm"
      onFocus={() => setFocused(true)}
      // Moving into the results keeps them; leaving altogether closes them.
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setFocused(false);
        }
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.preventDefault();
        done();
      }}
    >
      <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-muted">
        <SearchIcon />
      </span>
      <Input
        ref={input}
        type="search"
        aria-label="Search your library"
        placeholder="Search library"
        autoComplete="off"
        className="pr-2 pl-10"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setFocused(true);
        }}
      />
      {open && (
        <div
          // So a click on a result isn't lost to the box losing focus first.
          onMouseDown={(event) => event.preventDefault()}
          className="absolute top-full right-0 mt-2 flex max-h-[70dvh] w-full min-w-80 flex-col rounded-lg bg-raised py-2 shadow-lg"
        >
          <LibraryList
            term={term}
            onNavigate={done}
            onAdd={(words) => {
              showView({ name: "search", query: words });
              done();
            }}
          />
        </div>
      )}
    </div>
  );
}
