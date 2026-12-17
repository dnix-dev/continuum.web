"use client";

import { Menu } from "@base-ui/react/menu";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ChevronDownIcon, LinkIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useNarrow } from "@/components/shared-groups/useNarrow";
import { cn } from "@/lib/cn";

/** A web address as two lines: its site, then the rest of it. */
export function splitAddress(url: string) {
  const bare = url.replace(/^https?:\/\//i, "").replace(/^www\./i, "");
  const at = bare.search(/[/?#]/);
  return at < 0
    ? { host: bare, rest: "" }
    : { host: bare.slice(0, at), rest: bare.slice(at) };
}

const TRIGGER =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-(--soft) px-4 text-[14px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] outline-none hover:bg-(--soft2) focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:h-12 max-sm:w-full max-sm:text-[15px] [&_svg]:size-4";

/** One address in the list: a tile, its site and its path. */
function Row({ url, hint }: { url: string; hint?: ReactNode }) {
  const { host, rest } = splitAddress(url);
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-[9px] bg-hover text-secondary [&_svg]:size-[15px]"
      >
        <LinkIcon />
      </span>
      <span className="min-w-0 flex-1 text-left">
        <span className="block truncate text-[13.5px] font-semibold text-primary">
          {host}
        </span>
        {rest && (
          <span className="block truncate text-[12px] text-muted">{rest}</span>
        )}
      </span>
      {hint}
    </>
  );
}

/**
 * Picks one of the addresses found in a note. A list that opens over the page
 * on a desktop, and a sheet on a phone; either way it takes no room in the box
 * it is opened from.
 */
export function LinkChooser({
  links,
  onPick,
  stacked = false,
}: {
  links: string[];
  onPick: (url: string) => void;
  /** In a small window: full width, as on a phone, at any screen width. */
  stacked?: boolean;
}) {
  const narrow = useNarrow();
  const trigger = cn(TRIGGER, stacked && "h-12 w-full text-[15px]");
  const [sheet, setSheet] = useState(false);

  const label = (
    <>
      Choose link
      <ChevronDownIcon />
    </>
  );

  if (narrow) {
    return (
      <>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setSheet(true)}
          className={trigger}
        >
          {label}
        </button>
        {sheet && (
          <Modal
            title="From your notes"
            onClose={() => setSheet(false)}
            footer={
              <Button
                variant="soft"
                className={MODAL_BUTTON}
                onClick={() => setSheet(false)}
              >
                Cancel
              </Button>
            }
          >
            <ul className="flex flex-col gap-1">
              {links.map((url) => (
                <li key={url}>
                  <button
                    type="button"
                    onClick={() => {
                      setSheet(false);
                      onPick(url);
                    }}
                    className="flex min-h-14 w-full items-center gap-2.5 rounded-[12px] px-2.5 py-2 outline-none hover:bg-(--soft) focus-visible:bg-(--soft) focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                  >
                    <Row url={url} />
                  </button>
                </li>
              ))}
            </ul>
          </Modal>
        )}
      </>
    );
  }

  return (
    <Menu.Root>
      <Menu.Trigger className={trigger}>{label}</Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner align="end" sideOffset={8} className="z-40">
          <Menu.Popup className="w-[340px] max-w-[calc(100vw-2rem)] rounded-[16px] border border-border bg-raised p-1.5 shadow-(--shadow-popover) transition-[opacity,translate] duration-(--dur-fast) outline-none data-ending-style:-translate-y-1 data-ending-style:opacity-0 data-starting-style:-translate-y-1 data-starting-style:opacity-0 motion-reduce:transition-none">
            <Menu.Group>
              <Menu.GroupLabel className="px-2.5 pt-2 pb-1 text-[11.5px] font-bold tracking-[0.06em] text-muted uppercase">
                From your notes
              </Menu.GroupLabel>
              {links.map((url) => (
                <Menu.Item
                  key={url}
                  onClick={() => onPick(url)}
                  className="group/option flex min-h-12 cursor-pointer items-center gap-2.5 rounded-[12px] px-2.5 py-2 outline-none data-highlighted:bg-(--soft)"
                >
                  <Row
                    url={url}
                    hint={
                      <span
                        aria-hidden="true"
                        className={cn(
                          "text-[12px] font-bold text-accent-hover opacity-0",
                          "group-data-highlighted/option:opacity-100",
                        )}
                      >
                        Use
                      </span>
                    }
                  />
                </Menu.Item>
              ))}
            </Menu.Group>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}
