"use client";

import { useRef, useState } from "react";
import { IconButton } from "@/components/ui/IconButton";
import {
  ExternalIcon,
  LinkIcon,
  PencilIcon,
  PlusIcon,
} from "@/components/ui/icons";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { linkTexts } from "@/lib/linkify";
import { typeInfo } from "@/lib/mediaTypes";
import { fillNote, hasPlaceholders } from "@/lib/noteTemplate";
import { cleanUrl, hostOf, sourceHeading, sourceLabel } from "@/lib/sources";
import type { MediaItem } from "@/types/media";
import { SourceMark } from "./SourceChip";
import { SourceDialog } from "./SourceDialog";

/** The first web address written in a note, if any. */
function noteAddress(notes?: string) {
  for (const text of linkTexts(notes ?? "")) {
    const url = cleanUrl(text);
    if (url) return url;
  }
  return undefined;
}

/**
 * Where a title is watched or read, as a tab beside its notes. This is what a
 * shared group passes on, as one link; the notes never leave your library.
 */
export function WhereCard({
  item,
  kind,
}: {
  item: MediaItem;
  kind: "watch" | "read";
}) {
  const { setSource } = useLibrary();
  const { show } = useToast();
  const [editing, setEditing] = useState(false);
  const editButton = useRef<HTMLButtonElement>(null);
  const source = item.source;
  const label = source && sourceLabel(source);
  const unit = typeInfo(item.type).unit;
  // The link as it opens: the next chapter or episode filled in.
  const href = source?.url ? fillNote(source.url, item) : undefined;
  const opens = href && !hasPlaceholders(href) ? href : undefined;
  // Offered when the link lives in the note and nowhere else.
  const inNote = !source?.url ? noteAddress(item.notes) : undefined;

  const useNoteLink = () => {
    if (!inNote) return;
    setSource(item.id, {
      key: kind === "watch" ? "other" : undefined,
      name: source?.name ?? hostOf(inNote),
      url: inNote,
    });
    show({ variant: "success", title: "Link saved" });
  };

  return (
    <>
      <section
        aria-label={sourceHeading(kind)}
        className="flex gap-3 rounded-[20px] border border-border bg-surface px-3.5 py-3 shadow-sm min-[720px]:px-4 min-[720px]:py-3.5"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-accent-soft text-accent-hover [&_svg]:size-4"
        >
          <LinkIcon />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex min-h-8 items-center gap-2">
            <h2 className="text-[14px] font-bold">{sourceHeading(kind)}</h2>
            {label && (
              <IconButton
                ref={editButton}
                label={`Change ${sourceHeading(kind).toLowerCase()}`}
                className="-my-1.5 -mr-1.5 ml-auto size-11 rounded-[10px] min-[720px]:m-0 min-[720px]:ml-auto min-[720px]:size-8 [&_svg]:size-4"
                onClick={() => setEditing(true)}
              >
                <PencilIcon />
              </IconButton>
            )}
          </div>
          {label && source ? (
            <div className="mt-1 flex min-w-0 items-center gap-2.5 text-[14.5px]">
              <SourceMark source={source} />
              {opens ? (
                <a
                  href={opens}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-accent-hover underline-offset-2 outline-none hover:underline focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-3.5 [&_svg]:shrink-0"
                >
                  <span className="truncate">{label}</span>
                  <ExternalIcon />
                </a>
              ) : (
                <span className="truncate font-semibold">{label}</span>
              )}
            </div>
          ) : (
            <Button
              variant="soft"
              className="mt-1.5 gap-2 [&_svg]:size-4"
              onClick={() => setEditing(true)}
            >
              <PlusIcon />
              Add where you {kind}
            </Button>
          )}
          {inNote && (
            <Button
              variant="soft"
              className="mt-2.5 max-w-full"
              onClick={useNoteLink}
            >
              Use the link in my note
            </Button>
          )}
          <p className="mt-2 text-caption leading-snug text-secondary">
            Private to you, except in a group you share with links on.
            {unit && (
              <>
                {" "}
                Put{" "}
                <code className="font-semibold select-all">{`{{${unit}_number}}`}</code>{" "}
                in the link and it opens the next {unit}.
              </>
            )}
          </p>
        </div>
      </section>
      {editing && (
        <SourceDialog
          item={item}
          kind={kind}
          onClose={() => setEditing(false)}
          returnFocus={editButton}
        />
      )}
    </>
  );
}
