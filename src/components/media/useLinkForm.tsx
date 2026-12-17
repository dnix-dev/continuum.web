"use client";

import { useRef, useState, type FormEvent } from "react";
import { Input, FIELD } from "@/components/ui/Input";
import { FieldLabel } from "@/components/ui/FieldLabel";
import { Marquee } from "@/components/ui/Marquee";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { AlertIcon, BookIcon, InfoIcon, LinkIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";
import { getContinueFrom } from "@/lib/getContinueFrom";
import { typeInfo } from "@/lib/mediaTypes";
import { fillNote, hasPlaceholders } from "@/lib/noteTemplate";
import {
  cleanUrl,
  hostOf,
  linkLabel,
  NAME_MAX,
  type ItemLink,
} from "@/lib/sources";
import type { Entry, MediaItem } from "@/types/media";

/** Quick picks: links you have set on your other titles, each site once. */
function usedLinks(library: MediaItem[], current: string) {
  const seen = new Map<string, ItemLink>();
  for (const other of library) {
    const link = other.link;
    if (other.id === current || !link?.url) continue;
    const id = (link.name ?? hostOf(link.url)).toLowerCase();
    if (!seen.has(id)) seen.set(id, link);
  }
  return [...seen.values()].slice(0, 6);
}

/** The same look for the name and the link: a label, "Optional", and a box. */
/** A placeholder that follows your progress, as the saved link can hold it. */
const HOLDER =
  /(\{\{\s*(?:(?:chapter|episode)(?:_(?:number|name))?|season)\s*\}\})/gi;

const BOX = "h-12 rounded-[12px] max-sm:h-[52px] max-sm:text-base";

/**
 * The state and the fields of the link form, for the window that holds it and
 * for the inline form in a film's window: the same boxes, checks and save.
 */
export function useLinkForm({
  item,
  entry,
  kind,
  onDone,
}: {
  item: MediaItem;
  /** A collection's film: its own link, not the title's. */
  entry?: Entry;
  kind?: "watch" | "read";
  /** After a save or a removal. */
  onDone: () => void;
}) {
  const { library, setLink, setEntryLink } = useLibrary();
  const { show } = useToast();
  const current = entry ? entry.link : item.link;
  const save = (value?: ItemLink) =>
    entry ? setEntryLink(item.id, entry.id, value) : setLink(item.id, value);
  const [name, setName] = useState(current?.name ?? "");
  const [url, setUrl] = useState(current?.url ?? "");
  const nameField = useRef<HTMLInputElement>(null);
  const urlField = useRef<HTMLTextAreaElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const picks = usedLinks(library, item.id);
  // A film has no chapters or episodes to put in its link.
  const unit = entry ? undefined : typeInfo(item.type).unit;
  const tag = unit ? `{{${unit}_number}}` : undefined;

  const typedUrl = url.trim();
  const link = typedUrl ? cleanUrl(typedUrl) : undefined;
  // A link that isn't a web address stops Save, and says so as it is typed.
  const invalid = Boolean(typedUrl) && !link;
  // Nothing typed is no link at all.
  const next: ItemLink | undefined =
    name.trim() || link
      ? { name: name.trim() || undefined, url: link }
      : undefined;
  const changed = next?.name !== current?.name || next?.url !== current?.url;

  // Where the link opens, for the preview: the next chapter or episode.
  const upNext = getContinueFrom(item) ?? item.entries.at(-1);
  const follows = Boolean(!entry && link && hasPlaceholders(link));
  // The address as it would open now, for the next chapter or episode.
  const resolved = follows && link ? fillNote(link, item) : undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (invalid || !changed) return;
    save(next);
    show({
      variant: "success",
      title: next ? "Link saved" : "Link removed",
    });
    onDone();
  };

  /** Puts the placeholder where the cursor is, and keeps typing in the link. */
  const insertTag = () => {
    const field = urlField.current;
    if (!field || !tag) return;
    const from = field.selectionStart ?? url.length;
    const to = field.selectionEnd ?? url.length;
    setUrl(url.slice(0, from) + tag + url.slice(to));
    requestAnimationFrame(() => {
      field.focus();
      field.setSelectionRange(from + tag.length, from + tag.length);
    });
  };

  const insertButton = (className: string) =>
    tag && (
      <button
        type="button"
        // Keeps the cursor where it was in the link.
        onMouseDown={(event) => event.preventDefault()}
        onClick={insertTag}
        className={cn(
          "items-center gap-1.5 rounded-[9px] bg-(--soft) px-2.5 text-[12px] font-semibold text-accent-hover shadow-[inset_0_0_0_1px_var(--bord)] outline-none hover:bg-(--soft2) focus-visible:shadow-[0_0_0_3px_var(--ring)]",
          className,
        )}
      >
        <span aria-hidden="true" className="font-mono">
          {"{{ }}"}
        </span>
        Insert {unit}
        <span className="sm:hidden">number</span>
      </button>
    );

  const fields = (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <FieldLabel htmlFor="source-name" optional>
          Site name
        </FieldLabel>
        <Input
          id="source-name"
          ref={nameField}
          maxLength={NAME_MAX}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={
            kind === "watch"
              ? "e.g. Netflix"
              : kind === "read"
                ? "e.g. MangaDex"
                : "e.g. Site name"
          }
          autoComplete="off"
          className={BOX}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <FieldLabel htmlFor="source-link" optional>
          Link
        </FieldLabel>
        <div className="relative">
          {/* Two lines to start with, so a long address is seen whole. */}
          <textarea
            id="source-link"
            ref={urlField}
            rows={2}
            inputMode="url"
            value={url}
            // An address has no line breaks: Enter saves instead.
            onChange={(event) => setUrl(event.target.value.replace(/\s/g, ""))}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Paste the link"
            aria-invalid={invalid || undefined}
            aria-describedby="source-link-help"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            onScroll={(event) => setScrolled(event.currentTarget.scrollTop)}
            className={cn(
              FIELD,
              // The words are drawn by the layer above, so a placeholder can
              // have the accent colour; the cursor and the selection stay here.
              "peer block min-h-[76px] resize-none [scrollbar-width:none] rounded-[12px] py-3 pr-3 pl-10 leading-snug break-all caret-primary max-sm:min-h-[88px] max-sm:text-base",
              url && "text-transparent",
            )}
          />
          {url && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-[12px] border border-transparent py-3 pr-3 pl-10 text-body leading-snug break-all whitespace-pre-wrap text-primary max-sm:text-base"
            >
              <div style={{ transform: `translateY(-${scrolled}px)` }}>
                {url.split(HOLDER).map((part, index) =>
                  index % 2 ? (
                    <span key={index} className="text-accent">
                      {part}
                    </span>
                  ) : (
                    part
                  ),
                )}
              </div>
            </div>
          )}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3 text-muted transition-colors duration-150 peer-focus:text-accent [&_svg]:size-4"
          >
            <LinkIcon />
          </span>
        </div>
        {invalid ? (
          <p
            id="source-link-help"
            role="alert"
            className="flex items-center gap-1.5 text-[12.5px] font-semibold text-danger [&_svg]:size-3.5 [&_svg]:shrink-0"
          >
            <AlertIcon />
            Enter a full link starting with https://
          </p>
        ) : (
          <p
            id="source-link-help"
            className="flex items-center gap-1.5 text-[12.5px] text-secondary [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-accent"
          >
            <InfoIcon />
            Opens in a new tab from the title page.
          </p>
        )}
        {insertButton("inline-flex h-[34px] self-start")}
      </div>
      {link && (
        <div className="flex items-start gap-2 rounded-[12px] bg-hover px-3 py-2.5 text-[12.5px] text-secondary shadow-[inset_0_0_0_1px_var(--border)] [&_svg]:mt-px [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-accent">
          <BookIcon />
          <span className="min-w-0">
            Preview:{" "}
            {follows ? (
              upNext?.number !== undefined ? (
                <>
                  opens{" "}
                  <b className="font-semibold text-primary">
                    {unit
                      ? `${unit.charAt(0).toUpperCase()}${unit.slice(1)} `
                      : ""}
                    {upNext.number}
                  </b>{" "}
                  (your next {unit ?? "one"})
                </>
              ) : (
                "follows your progress."
              )
            ) : (
              "opens the title page."
            )}
            {resolved && (
              <span
                data-testid="link-preview"
                className="mt-1 block text-[12px] break-all text-primary"
              >
                {resolved}
              </span>
            )}
          </span>
        </div>
      )}
      {picks.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <p className="text-caption font-medium text-secondary">
            Used on your other titles
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {picks.map((pick) => (
              <li key={pick.url ?? pick.name}>
                <button
                  type="button"
                  onClick={() => {
                    setName(pick.name ?? (pick.url ? hostOf(pick.url) : ""));
                    setUrl(pick.url ?? "");
                  }}
                  className="h-8 max-w-full min-w-0 rounded-full bg-surface px-3 text-[13px] font-medium text-secondary shadow-[inset_0_0_0_1px_var(--border)] outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                >
                  <Marquee>{linkLabel(pick)}</Marquee>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  // Opens on the first empty box.
  const first = name.trim() && !url.trim() ? urlField : nameField;

  const remove = () => {
    save(undefined);
    show({ variant: "success", title: "Link removed" });
    onDone();
  };

  return { fields, submit, invalid, changed, current, remove, first };
}
