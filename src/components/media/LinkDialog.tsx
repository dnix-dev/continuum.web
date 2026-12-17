"use client";

import { useToast } from "@/components/ui/toast/ToastProvider";
import { useRef, useState, type FormEvent, type RefObject } from "react";
import { BoldNames } from "@/components/ui/BoldNames";
import { Button } from "@/components/ui/Button";
import {
  AlertIcon,
  BookIcon,
  CheckIcon,
  InfoIcon,
  LinkIcon,
  TrashIcon,
} from "@/components/ui/icons";
import { FieldLabel } from "@/components/ui/FieldLabel";
import { FIELD, Input } from "@/components/ui/Input";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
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
import type { MediaItem } from "@/types/media";
import { Marquee } from "@/components/ui/Marquee";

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
 * A link of your own for a title, and a name for it if you like. It opens
 * from the title page. Only you see it, unless you share it with a group.
 */
export function LinkDialog({
  item,
  kind,
  onClose,
  returnFocus,
}: {
  item: MediaItem;
  kind?: "watch" | "read";
  onClose: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const { library, setLink } = useLibrary();
  const { show } = useToast();
  const current = item.link;
  const [name, setName] = useState(current?.name ?? "");
  const [url, setUrl] = useState(current?.url ?? "");
  const nameField = useRef<HTMLInputElement>(null);
  const urlField = useRef<HTMLTextAreaElement>(null);
  const [scrolled, setScrolled] = useState(0);
  const picks = usedLinks(library, item.id);
  const unit = typeInfo(item.type).unit;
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
  const follows = Boolean(link && hasPlaceholders(link));
  // The address as it would open now, for the next chapter or episode.
  const resolved = follows && link ? fillNote(link, item) : undefined;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (invalid || !changed) return;
    setLink(item.id, next);
    show({
      variant: "success",
      title: next ? "Link saved" : "Link removed",
    });
    onClose();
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

  return (
    <Modal
      title="Link"
      size="fields"
      icon={
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-5"
        >
          <LinkIcon />
        </span>
      }
      description={
        <>
          A link for <BoldNames names={[item.title]} />. Only you see it unless
          you share it.
        </>
      }
      onClose={onClose}
      finalFocus={returnFocus}
      initialFocus={first}
      footer={
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:flex-nowrap">
          {current && (
            <button
              type="button"
              onClick={() => {
                setLink(item.id, undefined);
                show({ variant: "success", title: "Link removed" });
                onClose();
              }}
              className="order-last inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 text-[14px] font-semibold text-danger outline-none hover:bg-[color-mix(in_srgb,var(--danger)_16%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:order-first sm:mr-auto sm:h-10 sm:w-auto [&_svg]:size-4"
            >
              <TrashIcon />
              Remove
            </button>
          )}
          <Button
            variant="soft"
            className={cn(MODAL_BUTTON, "h-12 flex-1 sm:h-10 sm:flex-none")}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="source-form"
            disabled={invalid || !changed}
            className={cn(
              MODAL_BUTTON,
              "h-12 flex-1 shadow-[0_6px_16px_-4px_var(--glow)] sm:h-10 sm:flex-none [&_svg]:size-4",
            )}
          >
            <CheckIcon />
            Save
          </Button>
        </div>
      }
    >
      <form id="source-form" onSubmit={submit} noValidate>
        {fields}
      </form>
    </Modal>
  );
}
