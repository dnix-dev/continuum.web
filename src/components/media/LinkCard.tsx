"use client";

import { useRef, useState } from "react";
import {
  BookIcon,
  CheckIcon,
  ExternalIcon,
  FileTextIcon,
  LinkIcon,
  PencilIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { groupPill } from "@/components/group/groupPill";
import { cn } from "@/lib/cn";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { linkTexts } from "@/lib/linkify";
import { typeInfo } from "@/lib/mediaTypes";
import { fillNote, hasPlaceholders } from "@/lib/noteTemplate";
import { cleanUrl, hostOf, linkLabel } from "@/lib/sources";
import type { MediaItem } from "@/types/media";
import { LinkChooser } from "./LinkChooser";
import { LinkDialog } from "./LinkDialog";

/** The web addresses written in a note, each once, as many as five. */
function noteAddresses(notes?: string) {
  const found: string[] = [];
  for (const text of linkTexts(notes ?? "")) {
    const url = cleanUrl(text);
    if (url && !found.includes(url)) found.push(url);
  }
  return found.slice(0, 5);
}

/**
 * A title's own link, as a tab beside its notes. It is active: it opens from
 * here. It is what a shared group passes on, when its owner allows it; the notes
 * and the "where you watch or read" reminder never leave your library.
 */
export function LinkCard({
  item,
  kind,
}: {
  item: MediaItem;
  /** What is done with it, when it is watched or read. */
  kind?: "watch" | "read";
}) {
  const { setLink } = useLibrary();
  const { show } = useToast();
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const link = item.link;
  const label = link && linkLabel(link);
  const unit = typeInfo(item.type).unit;
  // The link as it opens: the next chapter or episode filled in.
  const href = link?.url ? fillNote(link.url, item) : undefined;
  const opens = href && !hasPlaceholders(href) ? href : undefined;
  // Offered when the link lives in the note and nowhere else.
  const found = !link?.url ? noteAddresses(item.notes) : [];

  /** Takes one of the addresses in the note as the title's link. */
  const takeNoteLink = (url: string) => {
    setLink(item.id, { name: link?.name ?? hostOf(url), url });
    show({ variant: "success", title: "Link saved" });
  };

  // What the chip says: the chapter or episode the link opens, when it follows
  // progress and one is known.
  const next = getContinueFrom(item) ?? item.entries.at(-1);
  const words = unit ?? "chapter";
  const follows = Boolean(link?.url && hasPlaceholders(link.url));
  const showUrl = link?.url?.replace(/^https?:\/\//i, "");

  // Nothing saved: just the box that adds it, as tall as the tabs beside it.
  if (!(label && link)) {
    const one = found.length === 1 ? found[0] : undefined;
    const several = found.length > 1;
    const primary =
      "inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[12px] bg-accent px-4 text-[14px] font-semibold text-on-accent shadow-[0_6px_16px_-4px_var(--glow)] outline-none hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] max-sm:h-12 max-sm:w-full max-sm:text-[15px] [&_svg]:size-4";
    const open = () => setEditing(true);
    return (
      <>
        {found.length === 0 ? (
          <button
            type="button"
            onClick={open}
            className="flex w-full items-center gap-3.5 rounded-[16px] border-[1.5px] border-dashed border-(--bord) bg-(--soft) px-4 py-3.5 text-left transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:border-solid hover:bg-(--soft2) focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none sm:min-h-[84px]"
          >
            <span
              aria-hidden="true"
              className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-surface text-accent shadow-sm [&_svg]:size-[18px]"
            >
              <PlusIcon />
            </span>
            <span className="min-w-0">
              <span className="block text-[14.5px] font-bold text-accent-hover">
                Add a link
              </span>
              <span className="block text-[12.5px] leading-snug text-secondary">
                {kind
                  ? `Save the page you ${kind} this on, so it's one tap away.`
                  : "Save a link for this title, so it's one tap away."}
              </span>
            </span>
          </button>
        ) : (
          // A link is in the notes: say which, and offer it.
          <div className="flex w-full items-center gap-3.5 rounded-[16px] border-[1.5px] border-dashed border-(--bord) bg-surface px-4 py-3.5 max-sm:flex-col max-sm:items-stretch sm:min-h-[84px]">
            <div className="flex min-w-0 flex-1 items-center gap-3.5">
              <span
                aria-hidden="true"
                className="relative flex size-11 shrink-0 items-center justify-center rounded-[12px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-5"
              >
                <LinkIcon />
                <span className="absolute -right-1 -bottom-1 flex size-[18px] items-center justify-center rounded-full bg-accent text-on-accent ring-2 ring-surface [&_svg]:size-3">
                  <PlusIcon />
                </span>
              </span>
              <div className="min-w-0">
                <p className="text-[15px] font-bold">Add a link</p>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-secondary sm:flex-nowrap">
                  {one ? (
                    <>
                      <span className="max-sm:basis-full sm:shrink-0 sm:whitespace-nowrap">
                        Found in your note
                      </span>
                      <span
                        title={one}
                        className="inline-flex h-[22px] max-w-[230px] min-w-0 items-center gap-1.5 rounded-[8px] bg-surface px-2 text-[12.5px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] max-sm:max-w-full [&_svg]:size-3 [&_svg]:shrink-0"
                      >
                        <FileTextIcon />
                        <span className="truncate">
                          {one
                            .replace(/^https?:\/\//i, "")
                            .replace(/^www\./i, "")}
                        </span>
                      </span>
                    </>
                  ) : (
                    <span className="sm:whitespace-nowrap">
                      Found {found.length} links in your notes
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 max-sm:flex-col max-sm:items-stretch">
              {one && (
                <>
                  <button
                    type="button"
                    onClick={() => takeNoteLink(one)}
                    aria-label={`Use this link: ${one}`}
                    className={primary}
                  >
                    <CheckIcon />
                    Use this link
                  </button>
                </>
              )}
              {several && (
                <>
                  <LinkChooser links={found} onPick={takeNoteLink} />
                  <button type="button" onClick={open} className={primary}>
                    <PlusIcon />
                    Add link
                  </button>
                </>
              )}
            </div>
          </div>
        )}
        {editing && (
          <LinkDialog
            item={item}
            kind={kind}
            onClose={() => setEditing(false)}
            returnFocus={editButton}
          />
        )}
      </>
    );
  }

  return (
    <>
      <div className="flex items-center gap-3.5 rounded-[16px] border border-border bg-surface p-3.5 shadow-sm sm:min-h-[84px]">
        <div className="min-w-0 flex-1">
          {showUrl && (
            <span
              className="block truncate text-[13px] text-secondary"
              title={link.url}
            >
              {showUrl}
            </span>
          )}
          <span
            className={cn(
              "mt-1 inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold [&_svg]:size-[13px]",
              follows && next?.number !== undefined
                ? "bg-(--soft) text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)]"
                : "bg-hover text-secondary",
            )}
          >
            {follows && next?.number !== undefined ? (
              <>
                <BookIcon />
                Opens {words.charAt(0).toUpperCase() + words.slice(1)}{" "}
                {next.number}
              </>
            ) : (
              <>
                <ExternalIcon />
                Opens the title page
              </>
            )}
          </span>
        </div>
        <button
          ref={editButton}
          type="button"
          onClick={() => setEditing(true)}
          aria-label={`Edit link, ${label}`}
          title="Edit link"
          className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-hover text-secondary transition-colors duration-(--dur-fast) ease-(--ease) outline-none hover:bg-selected hover:text-primary focus-visible:shadow-[0_0_0_3px_var(--ring)] motion-reduce:transition-none [&_svg]:size-4"
        >
          <PencilIcon />
        </button>
        {opens && (
          <a
            href={opens}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${label} (opens in a new tab)`}
            // The same soft pill as the button that goes back to the group.
            className={cn(
              groupPill,
              "h-9 shrink-0 gap-2 rounded-[10px] pr-3.5 pl-3 text-[13.5px] max-[420px]:px-2.5 min-[720px]:h-9 min-[720px]:text-[13.5px] [&_svg]:size-4",
            )}
          >
            <ExternalIcon />
            <span className="max-[420px]:sr-only">Open</span>
          </a>
        )}
      </div>
      {editing && (
        <LinkDialog
          item={item}
          kind={kind}
          onClose={() => setEditing(false)}
          returnFocus={editButton}
        />
      )}
    </>
  );
}
