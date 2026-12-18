"use client";

import Link from "next/link";
import {
  Segmented,
  SettingRow,
  type Segment,
} from "@/components/group/SettingSegments";
import { ShareIncluded } from "@/components/group/ShareIncluded";
import {
  InfoButton,
  Note,
  useNotes,
  type Notes,
} from "@/components/group/ShareNote";
import { ShareStats } from "@/components/group/ShareStats";
import { UnlistedNote } from "@/components/group/UnlistedNote";
import { Switch } from "@/components/ui/Switch";
import type { GroupKind, LibraryData, SeriesOrder } from "@/lib/libraryOps";
import {
  useEffect,
  useId,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import {
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  CopyIcon,
  GripIcon,
  LayersIcon,
  StarIcon,
  LinkIcon,
  LockIcon,
  UnlinkIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";

const ring = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
const primary = cn(
  ring,
  "flex items-center justify-center gap-2 rounded-[12px] bg-accent font-semibold text-on-accent hover:bg-accent-hover [&_svg]:size-[17px]",
);

function Privacy({ notes }: { notes: Notes }) {
  return (
    <div className="mt-3">
      <p className="flex items-center gap-2 text-[12.5px] text-secondary">
        <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-3.5">
          <LockIcon />
        </span>
        Your progress and notes stay private.
        <InfoButton id="privacy" title="privacy" notes={notes} />
      </p>
      <Note id="privacy" notes={notes} className="mt-1.5">
        Posters you uploaded or chose are shared with the titles.
      </Note>
    </div>
  );
}

/** The settings changed but not yet kept. */
export interface PendingChanges {
  dirty: boolean;
  /** Closing was tried while changes were waiting. */
  warn: boolean;
  saving: boolean;
  onSave: () => void;
  onDiscard: () => void;
}

/**
 * Shows one of several alternatives in a box as tall as the tallest, so
 * switching between them never resizes (or moves) the panel. The others stay
 * in place, unseen and out of reach.
 */
function Stack({
  active,
  children,
  className,
}: {
  active: number;
  children: ReactNode[];
  className?: string;
}) {
  return (
    <div className={cn("grid", className)}>
      {children.map((child, index) => (
        <div
          key={index}
          inert={index !== active}
          aria-hidden={index !== active || undefined}
          className={cn(
            "col-start-1 row-start-1 min-w-0",
            index !== active && "invisible",
          )}
        >
          {child}
        </div>
      ))}
    </div>
  );
}

/**
 * Save and Discard for the changes made in the panel. It appears when there is
 * something to save; the panel grows at the bottom only. It is pinned to the
 * bottom edge of what scrolls, so it is in sight wherever the panel is
 * scrolled to.
 */
function SaveBar({
  pending,
  sheet,
}: {
  pending: PendingChanges;
  sheet: boolean;
}) {
  const { warn, saving, onSave, onDiscard } = pending;
  const size = sheet ? "h-11" : "h-9";
  return (
    // A solid backing, so what scrolls under it does not show through.
    <div
      className={cn(
        "sticky bottom-0 z-10 mt-3 bg-raised pt-1.5",
        // In a sheet the body has padding at its foot, which sticking leaves
        // out: reach over it, so nothing shows beneath the bar.
        sheet &&
          "-bottom-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:-bottom-5 sm:pb-[calc(1.25rem+env(safe-area-inset-bottom))]",
      )}
    >
      <div
        role={warn ? "alert" : "status"}
        className={cn(
          "rounded-[12px] px-3 py-2.5 transition-shadow duration-(--dur-fast) motion-reduce:transition-none",
          warn
            ? "bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] shadow-[inset_0_0_0_1.5px_var(--danger)]"
            : "bg-accent-soft",
        )}
      >
        <Stack active={warn ? 1 : 0}>
          {[
            <div key="a">
              <p className="text-[13px] font-semibold text-primary">
                You have unsaved changes
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-secondary">
                Followers and the link only see them once you save.
              </p>
            </div>,
            <div key="b">
              <p className="text-[13px] font-semibold text-primary">
                Save or discard your changes first
              </p>
              <p className="mt-0.5 text-[12px] leading-snug text-secondary">
                They are not kept until you save them.
              </p>
            </div>,
          ]}
        </Stack>
        <div className="mt-2.5 flex gap-2">
          <button
            type="button"
            onClick={onDiscard}
            disabled={saving}
            className={cn(
              ring,
              "flex-1 rounded-[10px] bg-raised px-3 text-[13px] font-semibold text-primary hover:bg-selected disabled:opacity-60",
              size,
            )}
          >
            Discard
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            aria-busy={saving}
            className={cn(
              primary,
              "flex-1 px-3 text-[13px] disabled:opacity-70",
              size,
            )}
          >
            Save changes
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * What the share popover and sheet hold: how to make a link, or the link with
 * Copy and Stop sharing. `sheet` is the phone's larger targets.
 */
export function ShareBody({
  name,
  token,
  copyOf,
  listed,
  findable,
  held,
  blocked,
  onFindable,
  withEntries,
  onWithEntries,
  withSources,
  onWithSources,
  withOwn,
  onWithOwn,
  ownCount,
  entryCount,
  linked,
  sharable,
  imports,
  followers,
  hearts = 0,
  sheet,
  first,
  kind,
  onKind,
  order,
  onOrder,
  ranked,
  onRanked,
  onCreate,
  onStop,
  pending,
}: {
  name: string;
  token?: string;
  /** The creator and their link, while this group holds only what theirs does. */
  copyOf?: { creator: string; token: string };
  /** The group listed to others instead of this one, if one is. */
  listed?: LibraryData["unlisted"][string];
  /** Whether search and presets show it, or only the link reaches it. */
  findable: boolean;
  onFindable: (on: boolean) => void;
  /** Why it can't be listed, if it can't. */
  held?: "words" | "reported";
  /** This account may not share. */
  blocked: boolean;
  /** Whether followers also get the chapters and episodes typed in. */
  withEntries: boolean;
  onWithEntries: (on: boolean) => void;
  /** Whether the links to where each title is watched or read go out too. */
  withSources: boolean;
  onWithSources: (on: boolean) => void;
  /** Whether the titles typed in with "Add your own" go out too. */
  withOwn: boolean;
  onWithOwn: (on: boolean) => void;
  /** How many of the group's titles were typed in and could go out. */
  ownCount: number;
  /** How many chapters, episodes and films were typed in and could go out. */
  entryCount: number;
  /** How many of the group's shareable titles have such a link. */
  linked: number;
  /** How many of the group's titles can be shared at all. */
  sharable: number;
  /** How many times people added this group to their library. */
  imports: number;
  /** Copies still linked to this one, offered the titles added to it. */
  followers: number;
  /** How many people hearted it, always said to the one who shared it. */
  hearts?: number;
  sheet: boolean;
  /** The control focus goes to on opening. */
  first: RefObject<HTMLElement | null>;
  /** What the shared group was said to be. */
  kind?: GroupKind;
  onKind: (kind: GroupKind) => void;
  /** How a shared series is ordered. */
  order?: SeriesOrder;
  onOrder: (order: SeriesOrder) => void;
  /** Whether the titles are drawn with rank numbers. */
  ranked: boolean;
  onRanked: (on: boolean) => void;
  onCreate: (kind: GroupKind, order?: SeriesOrder) => Promise<void>;
  onStop: () => void;
  /** Changes made here wait for Save; closing with some asks what to do. */
  pending?: PendingChanges;
}) {
  const [creating, setCreating] = useState(false);
  // Said before the link is made: there is no default.
  const [chosen, setChosen] = useState<GroupKind | undefined>();
  // A series is put in release order unless the creator says otherwise.
  const [chosenOrder, setChosenOrder] = useState<SeriesOrder>("release");
  const rankedId = useId();
  const notes = useNotes();
  // Turning ranking off, when people follow the group: said first, here.
  const [unranking, setUnranking] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = token ? `${window.location.origin}/share/${token}` : "";

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard refused (e.g. not a secure page): the link is still shown.
    }
  };

  const create = async () => {
    if (!chosen) return;
    setCreating(true);
    await onCreate(chosen, chosen === "series" ? chosenOrder : undefined);
    setCreating(false);
  };

  const group = <b className="font-semibold text-primary">{name}</b>;

  if (!token && blocked) {
    return (
      <p className="mt-2.5 text-[13.5px] leading-normal text-secondary">
        Sharing is turned off for your account.
      </p>
    );
  }

  if (!token && copyOf) {
    return (
      <>
        <p className="mt-2.5 text-[13.5px] leading-normal text-secondary">
          Same titles as{" "}
          <b className="font-semibold text-primary">{copyOf.creator}</b>&apos;s
          group. Add or remove a title to share your own.
        </p>
        <Link
          ref={first as RefObject<HTMLAnchorElement>}
          href={`/share/${copyOf.token}`}
          className={cn(
            primary,
            "mt-3 w-full text-[14.5px]",
            sheet ? "h-12" : "h-11",
          )}
        >
          <LinkIcon />
          View their shared group
        </Link>
      </>
    );
  }

  if (!token) {
    return (
      <>
        <p className="mt-2.5 text-[13.5px] leading-normal text-secondary">
          Share the titles in {group} with a link. Anyone signed in can add them
          to their own library.
        </p>
        <KindChoice
          value={chosen}
          onChange={setChosen}
          sheet={sheet}
          first={first as RefObject<HTMLButtonElement>}
        />
        {chosen === "series" && (
          <OrderChoice
            value={chosenOrder}
            onChange={setChosenOrder}
            notes={notes}
          />
        )}
        <button
          type="button"
          onClick={create}
          disabled={creating || !chosen}
          aria-busy={creating}
          className={cn(
            primary,
            "mt-3 w-full text-[14.5px] disabled:opacity-70",
            sheet ? "h-12" : "h-11",
          )}
        >
          {creating ? (
            <span
              aria-hidden="true"
              className="size-[17px] animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
            />
          ) : (
            <LinkIcon />
          )}
          Create share link
        </button>
        <UnlistedNote other={listed} />
        <Privacy notes={notes} />
      </>
    );
  }

  return (
    <>
      <p className="mt-2 text-[13px] leading-[1.45] text-secondary">
        Anyone signed in with the link can view {group}.
      </p>
      <div className="mt-3 flex gap-1.5">
        <input
          readOnly
          value={url}
          aria-label="Share link"
          // Selected when clicked, not when the panel opens.
          onClick={(event) => event.currentTarget.select()}
          className={cn(
            ring,
            "min-w-0 flex-1 truncate rounded-[12px] bg-hover px-3 font-mono text-[12.5px] font-medium text-secondary",
            sheet ? "h-11" : "h-10",
          )}
        />
        <button
          ref={first as RefObject<HTMLButtonElement>}
          type="button"
          onClick={copy}
          className={cn(
            primary,
            "shrink-0 px-3.5 text-[13.5px] [&_svg]:size-[15px]",
            "shadow-(--shadow-cta)",
            sheet ? "h-11" : "h-10",
            copied &&
              "bg-(--cover-wash) text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] hover:bg-(--cover-wash)",
          )}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <span role="status" className="sr-only">
        {copied ? "Link copied" : ""}
      </span>
      <ShareStats
        id={token}
        imports={imports}
        followers={followers}
        hearts={hearts}
      />
      <KindSwitch
        value={kind ?? "recommendations"}
        onChange={onKind}
        notes={notes}
      />
      {kind === "series" ? (
        <OrderChoice
          value={order ?? "custom"}
          onChange={onOrder}
          notes={notes}
        />
      ) : (
        <div className="mt-3">
          <div className="flex min-h-9 items-center gap-1.5">
            <p id={rankedId} className="text-[13px] font-bold text-primary">
              Ranked list
            </p>
            <InfoButton id="ranked" title="Ranked list" notes={notes} />
            <Switch
              checked={ranked}
              onCheckedChange={(on) => {
                if (!on && followers > 0) setUnranking(true);
                else onRanked(on);
              }}
              aria-labelledby={rankedId}
              className="ml-auto"
            />
          </div>
          <Note id="ranked" notes={notes} className="mt-1.5">
            {ranked
              ? `A ranking, like a top 10: people who add it get the numbers, and keep your order while linked.${followers > 0 ? " If you reorder it, they are asked to use your new order." : ""}`
              : "Loose picks: people who add it get no numbers and can reorder freely."}
          </Note>
          {unranking && (
            <div
              role="alert"
              className="mt-2.5 border-t border-border pt-2.5 text-[12px] leading-snug text-secondary"
            >
              {followers} {followers === 1 ? "person follows" : "people follow"}{" "}
              this group. They’ll be able to put their copies in any order, and
              the rank numbers go.
              <span className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUnranking(false);
                    onRanked(false);
                  }}
                  className="h-8 rounded-[10px] bg-pick px-3 text-[13px] font-semibold text-on-pick outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                >
                  Turn off ranking
                </button>
                <button
                  type="button"
                  onClick={() => setUnranking(false)}
                  className="h-8 rounded-[10px] bg-raised px-3 text-[13px] font-semibold text-primary outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                >
                  Keep ranking
                </button>
              </span>
            </div>
          )}
        </div>
      )}
      <ShareIncluded
        notes={notes}
        options={[
          {
            id: "own",
            title: "Include my own titles",
            checked: withOwn,
            onChange: onWithOwn,
            summary: "own titles",
            chip: String(ownCount),
            quiet: ownCount === 0,
            note: (
              <>
                {ownCount > 0
                  ? `${ownCount} ${ownCount === 1 ? "title was" : "titles were"} typed in by you. `
                  : "None of the titles was typed in with Add your own yet. Collections stay private. "}
                Only the name, type, year and number of episodes or chapters go
                out. Progress and notes stay private. Copies get them as titles
                of their own, with your type made for them if you made one.
              </>
            ),
          },
          {
            id: "findable",
            title: "Show in Add → Group",
            checked: findable,
            onChange: onFindable,
            disabled: Boolean(held),
            summary: "Listed in Add",
            chip: findable ? "Listed" : "Link only",
            quiet: !findable,
            note:
              held === "words"
                ? "A name here isn’t allowed in public listings. Rename it to list this group."
                : held === "reported"
                  ? "This group was reported, so it isn’t listed while it’s reviewed."
                  : findable
                    ? "Others can find it by name and on their dashboard. Turn this off to share it privately, by link only."
                    : "Only people you send the link to can find it. Turn this on to share this group publicly.",
          },
          {
            id: "entries",
            title: "Include entries I add",
            checked: withEntries,
            onChange: onWithEntries,
            summary: "entries",
            chip: String(entryCount),
            quiet: entryCount === 0,
            note: "Chapters, episodes and films you added. Followers get them from their refresh button.",
          },
          {
            id: "links",
            title: "Include where-to-watch and read links",
            checked: withSources,
            onChange: onWithSources,
            summary: "links",
            chip: `${linked} of ${sharable}`,
            quiet: linked === 0,
            note: (
              <>
                {linked > 0
                  ? `${linked} of ${sharable} ${sharable === 1 ? "title has" : "titles have"} a link. `
                  : "None of the titles has a link yet. "}
                Only the link in each title&apos;s &ldquo;Where you watch or
                read&rdquo; tab. Notes stay private. Copies get it in the same
                tab.
              </>
            ),
          },
        ]}
      />
      {pending?.dirty && <SaveBar pending={pending} sheet={sheet} />}
      <UnlistedNote other={listed} />
      <Privacy notes={notes} />
      <div className="mt-3 border-t border-border pt-2">
        <button
          type="button"
          onClick={onStop}
          className={cn(
            ring,
            "flex h-10 items-center gap-2 rounded-[12px] px-2.5 text-[13.5px] font-semibold text-danger [&_svg]:size-4",
            "hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]",
          )}
        >
          <UnlinkIcon />
          Stop sharing
        </button>
      </div>
    </>
  );
}

const KINDS: { value: GroupKind; label: string; hint: string }[] = [
  {
    value: "series",
    label: "Series",
    hint: "Related titles, like the anime, movies and manga of one franchise.",
  },
  {
    value: "recommendations",
    label: "Recommendations",
    hint: "A list of picks you want to pass on to other people.",
  },
];

/** Before the link: what is this group? Two choices, none picked for them. */
function KindChoice({
  value,
  onChange,
  sheet,
  first,
}: {
  value?: GroupKind;
  onChange: (kind: GroupKind) => void;
  sheet: boolean;
  first: RefObject<HTMLButtonElement>;
}) {
  const label = useId();
  return (
    <div className="mt-3">
      <p id={label} className="text-[13px] font-semibold text-primary">
        What is this group?
      </p>
      <div
        role="radiogroup"
        aria-labelledby={label}
        className="mt-1.5 flex flex-col gap-1.5"
      >
        {KINDS.map((option, at) => {
          const on = value === option.value;
          return (
            <button
              key={option.value}
              ref={at === 0 ? first : undefined}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(option.value)}
              className={cn(
                ring,
                "flex items-start gap-2.5 rounded-[12px] px-3 py-2.5 text-left transition-colors duration-(--dur-fast) ease-(--ease) motion-reduce:transition-none",
                sheet && "min-h-12",
                on
                  ? "bg-(--soft) shadow-[inset_0_0_0_1.5px_var(--accent)]"
                  : "bg-hover hover:bg-selected",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border-2",
                  on ? "border-accent" : "border-muted/60",
                )}
              >
                {on && <span className="size-2 rounded-full bg-accent" />}
              </span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold text-primary">
                  {option.label}
                </span>
                <span className="mt-0.5 block text-[12px] leading-snug text-muted">
                  {option.hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

const KIND_SEGMENTS: Segment<GroupKind>[] = [
  { value: "series", label: "Series", name: "Series", icon: <LayersIcon /> },
  {
    value: "recommendations",
    label: "Recommendations",
    name: "Recommendations",
    icon: <StarIcon />,
  },
];

const KIND_HINTS: Record<GroupKind, string> = {
  series: "Related titles, like the anime, movies and manga of one franchise.",
  recommendations:
    "A list of picks, like a top 10, shown in the order you choose.",
};

/** After the link: what the group is, as a switch to change it. */
function KindSwitch({
  value,
  onChange,
  notes,
}: {
  value: GroupKind;
  onChange: (kind: GroupKind) => void;
  notes: Notes;
}) {
  const label = useId();
  return (
    <SettingRow
      id="kind"
      title="This group is"
      titleId={label}
      notes={notes}
      note={KIND_HINTS[value]}
    >
      <Segmented
        items={KIND_SEGMENTS}
        value={value}
        onChange={onChange}
        labelledBy={label}
      />
    </SettingRow>
  );
}

const ORDER_SEGMENTS: Segment<SeriesOrder>[] = [
  {
    value: "release",
    label: "Release",
    name: "Release order",
    icon: <CalendarIcon />,
  },
  {
    value: "timeline",
    label: "Timeline",
    name: "Timeline order",
    icon: <ClockIcon />,
  },
  {
    value: "custom",
    label: "My order",
    name: "My own order",
    icon: <GripIcon />,
  },
];

const ORDER_HINTS: Record<SeriesOrder, string> = {
  release:
    "Titles follow their release dates. Sorted by year now; titles added later go at the end.",
  timeline: "The story’s own order. You arrange it with Reorder.",
  custom: "Keep the order the group has now.",
};

/** A series: how its titles are ordered, said to the people who add it. */
function OrderChoice({
  value,
  onChange,
  notes,
}: {
  value: SeriesOrder;
  onChange: (order: SeriesOrder) => void;
  notes: Notes;
}) {
  const label = useId();
  return (
    <SettingRow
      id="order"
      title="How is it ordered?"
      titleId={label}
      notes={notes}
      note={ORDER_HINTS[value]}
    >
      <Segmented
        items={ORDER_SEGMENTS}
        value={value}
        onChange={onChange}
        labelledBy={label}
      />
    </SettingRow>
  );
}
