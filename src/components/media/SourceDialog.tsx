"use client";

import { useToast } from "@/components/ui/toast/ToastProvider";
import {
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { BoldNames } from "@/components/ui/BoldNames";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { BanIcon, CheckIcon, PlusIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";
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
import { ServiceLogo } from "./ServiceLogo";
import { Marquee } from "@/components/ui/Marquee";

/** Quick picks: sources you have set on your other titles, each once. */
function usedSources(library: MediaItem[], current: string) {
  const seen = new Map<string, ItemSource>();
  for (const other of library) {
    const source = other.source;
    if (other.id === current || !source) continue;
    // A known service is already in the grid; only your own are suggested.
    if (source.key && source.key !== "other") continue;
    if (!sourceLabel(source)) continue;
    const id = (source.url ?? source.name ?? "").toLowerCase();
    if (!seen.has(id)) seen.set(id, source);
  }
  return [...seen.values()].slice(0, 6);
}

const TILES = [
  { value: "", label: "None" },
  ...SERVICES.map((service) => ({ value: service.key, label: service.name })),
  { value: "other", label: "Other" },
] as { value: string; label: string }[];

/** One tile of the grid: a logo chip over the service's name. */
function Tile({
  value,
  label,
  chosen,
  onPick,
  tileRef,
  wide,
}: {
  value: string;
  label: string;
  /** A flat row across the whole grid, not a square tile. */
  wide?: boolean;
  chosen: boolean;
  onPick: () => void;
  tileRef?: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <button
      ref={tileRef}
      type="button"
      role="radio"
      aria-checked={chosen}
      // One stop in the Tab order: the chosen tile; arrows move within.
      tabIndex={chosen ? 0 : -1}
      data-value={value}
      onClick={onPick}
      className={cn(
        wide
          ? "relative col-span-full flex h-12 min-w-0 flex-row items-center justify-center gap-2.5 rounded-[14px] px-3 outline-none"
          : "relative flex h-[92px] min-w-0 flex-col items-center justify-center gap-2 rounded-[16px] px-1 outline-none",
        "transition-[background-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
        chosen
          ? "bg-surface shadow-[inset_0_0_0_1.5px_var(--accent),0_0_0_3px_var(--ring)]"
          : "bg-hover hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)]",
      )}
    >
      {value === "" ? (
        <ServiceLogo>
          <span className="text-muted [&_svg]:size-5">
            <BanIcon />
          </span>
        </ServiceLogo>
      ) : value === "other" ? (
        // A smaller mark, as the row is a flat one.
        <ServiceLogo size={24}>
          <span className="text-accent [&_svg]:size-3.5">
            <PlusIcon />
          </span>
        </ServiceLogo>
      ) : (
        <ServiceLogo service={value} />
      )}
      <span
        className={cn(
          "font-semibold text-primary",
          wide
            ? "text-[13.5px]"
            : "line-clamp-2 text-center text-[12.5px] leading-tight",
        )}
      >
        {label}
      </span>
      {chosen && (
        <span
          aria-hidden="true"
          className="absolute top-[7px] right-[7px] flex size-5 items-center justify-center rounded-full bg-accent text-on-accent [&_svg]:size-3"
        >
          <CheckIcon />
        </span>
      )}
    </button>
  );
}

/**
 * Where you watch or read a title: a grid of services, or a name and a link of
 * your own. All of it is optional, and only you see it.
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
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const { library, setSource } = useLibrary();
  const { show } = useToast();
  const current = item.source;
  // Reading has no grid of services: it is a site you name or link.
  const [key, setKey] = useState(
    kind === "watch" ? (current?.key ?? "") : "other",
  );
  const [name, setName] = useState(current?.name ?? "");
  const [url, setUrl] = useState(current?.url ?? "");
  const [error, setError] = useState<string>();
  const grid = useRef<HTMLDivElement>(null);
  const chosenTile = useRef<HTMLButtonElement>(null);
  const nameField = useRef<HTMLInputElement>(null);
  const own = key === "other";
  const service = SERVICES.find((one) => one.key === key);
  const picks = usedSources(library, item.id);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const link = url.trim() ? cleanUrl(url) : undefined;
    if (own && url.trim() && !link) {
      setError("Enter a web address, like example.com/page.");
      return;
    }
    const typed = own && (name.trim() || link);
    // No service, or "Other" with nothing typed, is no source at all.
    const next: ItemSource | undefined =
      kind === "watch" && service
        ? { key: service.key }
        : typed
          ? {
              key: kind === "watch" ? "other" : undefined,
              name: name.trim() || undefined,
              url: link,
            }
          : undefined;
    setSource(item.id, next);
    show({
      variant: "success",
      title: next ? "Source saved" : "Source removed",
    });
    onClose();
  };

  /** Arrows move the choice through the grid; Home and End jump to the ends. */
  const onKeyDown = (event: KeyboardEvent) => {
    const tiles = [...(grid.current?.querySelectorAll("button") ?? [])];
    const at = tiles.findIndex((tile) => tile === document.activeElement);
    if (at < 0) return;
    // A row is as many tiles as share the first one's line.
    const columns = tiles.filter(
      (tile) => tile.offsetTop === tiles[0].offsetTop,
    ).length;
    const step: Record<string, number> = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    };
    let to = at;
    if (event.key in step) to = at + step[event.key];
    else if (event.key === "Home") to = 0;
    else if (event.key === "End") to = tiles.length - 1;
    else return;
    event.preventDefault();
    const next = tiles[Math.min(Math.max(to, 0), tiles.length - 1)];
    next.focus();
    setKey(next.dataset.value ?? "");
    setError(undefined);
  };

  const panel = (
    // Soft box for the fields of your own source.
    <div
      className={cn(
        "flex flex-col gap-3.5 rounded-[18px] bg-accent-soft p-3.5 shadow-[inset_0_0_0_1px_var(--accent-line)]",
        kind === "watch" && "mt-3.5",
      )}
    >
      <Field
        ref={nameField}
        label={kind === "watch" ? "Name" : "Site name"}
        optional
        maxLength={NAME_MAX}
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder={
          kind === "watch" ? "Plex, a friend’s account…" : "MangaDex, Kindle…"
        }
        autoComplete="off"
      />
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
                    setError(undefined);
                  }}
                  className="h-8 max-w-full min-w-0 rounded-full bg-surface px-3 text-[13px] font-medium text-secondary shadow-[inset_0_0_0_1px_var(--border)] outline-none hover:bg-hover focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                >
                  <Marquee>{sourceLabel(pick)}</Marquee>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <Modal
      title={sourceHeading(kind)}
      description={
        <>
          Just a reminder for <BoldNames names={[item.title]} />. Only you see
          it.
        </>
      }
      onClose={onClose}
      finalFocus={returnFocus}
      // The chosen tile, when there is a grid.
      initialFocus={kind === "watch" ? chosenTile : undefined}
      footerStart={
        current && (
          <Button
            variant="soft"
            className="bg-transparent px-2.5 font-semibold text-secondary hover:bg-hover"
            onClick={() => {
              setSource(item.id, undefined);
              show({ variant: "success", title: "Source removed" });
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
      <form id="source-form" onSubmit={submit} noValidate>
        {kind === "watch" ? (
          <>
            <p className="mb-2.5 flex items-baseline justify-between">
              <span
                id="source-service"
                className="text-[13.5px] font-semibold text-primary"
              >
                Service
              </span>
              <span className="text-xs font-medium text-muted">Optional</span>
            </p>
            <div
              ref={grid}
              role="radiogroup"
              aria-labelledby="source-service"
              onKeyDown={onKeyDown}
              className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2 min-[720px]:grid-cols-[repeat(4,minmax(0,1fr))] min-[720px]:gap-2.5"
            >
              {TILES.map((tile) => (
                <Tile
                  key={tile.value}
                  {...tile}
                  chosen={key === tile.value}
                  // "Other" is a flat row across the bottom of the grid.
                  wide={tile.value === "other"}
                  tileRef={key === tile.value ? chosenTile : undefined}
                  onPick={() => {
                    setKey(tile.value);
                    setError(undefined);
                    // The fields of "Other" open with Name ready to type in.
                    if (tile.value === "other") {
                      requestAnimationFrame(() => nameField.current?.focus());
                    }
                  }}
                />
              ))}
            </div>
            {service && (
              <p className="mt-3.5 mb-1.5 text-[13px] text-secondary">
                Shown on the title page as{" "}
                <b className="font-semibold text-primary">{service.name}</b>.
              </p>
            )}
            {/* Opens over 160ms; the fields can't be reached while it is shut. */}
            <div
              inert={!own}
              aria-hidden={!own}
              className={cn(
                "grid transition-[grid-template-rows,opacity] duration-[160ms] ease-out motion-reduce:transition-none",
                own
                  ? "grid-rows-[1fr] opacity-100"
                  : "grid-rows-[0fr] opacity-0",
              )}
            >
              <div className="min-h-0 overflow-hidden px-1 pb-1">{panel}</div>
            </div>
          </>
        ) : (
          panel
        )}
      </form>
    </Modal>
  );
}
