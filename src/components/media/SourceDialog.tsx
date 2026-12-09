"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { cn } from "@/lib/cn";
import { useLibrary } from "@/context/LibraryProvider";
import {
  cleanUrl,
  hostOf,
  NAME_MAX,
  SERVICES,
  sourceHeading,
  sourceLabel,
  type ItemSource,
} from "@/lib/sources";
import type { MediaItem } from "@/types/media";

/** Quick picks: sources you have set on your other titles, each once. */
function usedSources(library: MediaItem[], current: string) {
  const seen = new Map<string, ItemSource>();
  for (const other of library) {
    const source = other.source;
    if (other.id === current || !source) continue;
    // A known service is already in the list; only your own are suggested.
    if (source.key && source.key !== "other") continue;
    const label = sourceLabel(source);
    if (!label) continue;
    const id = (source.url ?? source.name ?? "").toLowerCase();
    if (!seen.has(id)) seen.set(id, source);
  }
  return [...seen.values()].slice(0, 6);
}

/**
 * Where you watch or read a title: a service from a short list, or a name and a
 * link of your own. All of it is optional, and only you see it.
 */
export function SourceDialog({
  item,
  kind,
  onClose,
  returnFocus,
}: {
  item: MediaItem;
  kind: "watch" | "read";
  onClose: () => void;
  returnFocus?: React.RefObject<HTMLElement | null>;
}) {
  const { library, setSource } = useLibrary();
  const current = item.source;
  // Reading has no list of services: it is a site you name or link.
  const [key, setKey] = useState(
    kind === "watch" ? (current?.key ?? "") : "other",
  );
  const [name, setName] = useState(current?.name ?? "");
  const [url, setUrl] = useState(current?.url ?? "");
  const [error, setError] = useState<string>();
  const own = key === "other";
  const picks = usedSources(library, item.id);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const link = url.trim() ? cleanUrl(url) : undefined;
    if (url.trim() && !link) {
      setError("Enter a web address, like example.com/page.");
      return;
    }
    const typed = own && (name.trim() || link);
    // "Other" with nothing typed, or no service, is no source at all.
    const next: ItemSource | undefined =
      kind === "watch" && key && key !== "other"
        ? { key, url: link }
        : typed
          ? {
              key: kind === "watch" ? "other" : undefined,
              name: name.trim() || undefined,
              url: link,
            }
          : undefined;
    setSource(item.id, next);
    onClose();
  };

  return (
    <Modal
      title={sourceHeading(kind)}
      description={`Just a reminder for ${item.title}. Only you see it.`}
      onClose={onClose}
      finalFocus={returnFocus}
      footerStart={
        current && (
          <Button
            variant="soft"
            className="bg-transparent px-2.5 font-semibold text-secondary hover:bg-hover"
            onClick={() => {
              setSource(item.id, undefined);
              onClose();
            }}
          >
            Remove
          </Button>
        )
      }
      footer={
        <>
          <Button variant="soft" className={MODAL_BUTTON} onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="source-form" className={MODAL_BUTTON}>
            Save
          </Button>
        </>
      }
    >
      <form
        id="source-form"
        onSubmit={submit}
        className="flex flex-col gap-4"
        noValidate
      >
        {kind === "watch" && (
          // The services in plain view, not behind a dropdown; tap again to clear.
          <div
            role="radiogroup"
            aria-label="Service"
            className="flex flex-col gap-1.5"
          >
            <p className="flex justify-between text-caption font-medium">
              <span>Service</span>
              <span className="font-normal text-muted">Optional</span>
            </p>
            <div className="grid grid-cols-2 gap-2 min-[480px]:grid-cols-3">
              {[
                ...SERVICES.map((service) => ({
                  value: service.key as string,
                  label: service.name as string,
                })),
                { value: "other", label: "Other, or my own" },
              ].map((option) => {
                const chosen = key === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={chosen}
                    onClick={() => setKey(chosen ? "" : option.value)}
                    className={cn(
                      "flex min-h-11 items-center justify-center rounded-[13px] px-2.5 text-center text-[13.5px] leading-tight font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]",
                      chosen
                        ? "bg-accent-soft text-accent-hover shadow-[inset_0_0_0_1.5px_var(--accent)]"
                        : "bg-hover text-secondary hover:bg-selected",
                    )}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}
        {own && (
          <Field
            label={kind === "watch" ? "Name" : "Site name"}
            optional
            maxLength={NAME_MAX}
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={
              kind === "watch"
                ? "Plex, a friend’s account…"
                : "MangaDex, Kindle…"
            }
            autoComplete="off"
          />
        )}
        {(own || (kind === "watch" && key)) && (
          <Field
            label="Link"
            optional
            inputMode="url"
            value={url}
            error={error}
            hint="Opens in a new tab from the title page."
            onChange={(event) => {
              setUrl(event.target.value);
              setError(undefined);
            }}
            placeholder="example.com/page"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
          />
        )}
        {own && picks.length > 0 && (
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
                      setError(undefined);
                    }}
                    className="h-8 max-w-full truncate rounded-full bg-hover px-3 text-[13px] font-medium text-secondary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                  >
                    {sourceLabel(pick)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </form>
    </Modal>
  );
}
