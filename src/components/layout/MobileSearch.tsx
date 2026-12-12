"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useRef, useState } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { IconButton } from "@/components/ui/IconButton";
import { Input } from "@/components/ui/Input";
import { useView, type View } from "@/context/ViewProvider";
import { LibraryList } from "./LibraryList";
import { useSteadyPanel } from "./useSteadyPanel";
import { useVisibleHeight } from "./useVisibleHeight";

/** The phone's library search: a panel that drops from the top. */
export function MobileSearch({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const { view, showView } = useView();
  const [query, setQuery] = useState("");
  const addedFrom = useRef<View>(null);
  const close = () => onOpenChange(false);
  const visible = useVisibleHeight();
  useSteadyPanel(open, input);

  const add = (words: string) => {
    addedFrom.current = view;
    showView({ name: "search", query: words });
    close();
  };
  // After "Add", stay in the Add screen's box instead of returning here.
  const finalFocus = () => {
    const added = addedFrom.current && addedFrom.current !== view;
    addedFrom.current = null;
    return (
      (added && document.querySelector<HTMLElement>("[data-search-input]")) ||
      true
    );
  };

  return (
    <Dialog.Root
      open={open}
      onOpenChange={onOpenChange}
      // Each visit starts with an empty box.
      onOpenChangeComplete={(next) => !next && setQuery("")}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 bg-backdrop transition-opacity duration-(--dur-base) ease-(--ease) data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Dialog.Popup
          initialFocus={input}
          finalFocus={finalFocus}
          // Ends above the keyboard, so the whole list can be reached.
          style={
            visible ? { maxHeight: `min(80dvh, ${visible}px)` } : undefined
          }
          className="fixed inset-x-0 top-0 flex max-h-[80dvh] flex-col gap-2 rounded-b-lg bg-raised pt-[max(env(safe-area-inset-top),0.5rem)] pb-2 shadow-lg transition-opacity duration-(--dur-base) ease-(--ease) data-ending-style:opacity-0 data-starting-style:opacity-0"
        >
          <Dialog.Title className="sr-only">Search your library</Dialog.Title>
          <div role="search" className="flex items-center gap-2 px-3">
            <Input
              ref={input}
              data-library-search
              type="search"
              aria-label="Search your library"
              placeholder="Search library"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                // The keyboard's search key folds it away, so the whole list shows.
                if (event.key === "Enter" && !event.nativeEvent.isComposing)
                  event.currentTarget.blur();
              }}
              enterKeyHint="search"
            />
            <IconButton label="Close search" onClick={close}>
              <CloseIcon />
            </IconButton>
          </div>
          <LibraryList term={query.trim()} onNavigate={close} onAdd={add} />
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
