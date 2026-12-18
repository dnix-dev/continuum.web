"use client";

import Link from "next/link";
import {
  Hint,
  Segmented,
  SettingCard,
  type Segment,
} from "@/components/group/SettingSegments";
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
  DownloadIcon,
  GripIcon,
  HeartIcon,
  InfoIcon,
  LayersIcon,
  ListIcon,
  RefreshIcon,
  StarIcon,
  LinkIcon,
  LockIcon,
  UnlinkIcon,
} from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { CountUp } from "@/components/ui/CountUp";
import { Tip } from "@/components/ui/tip";

const ring = "outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]";
const primary = cn(
  ring,
  "flex items-center justify-center gap-2 rounded-[12px] bg-accent font-semibold text-on-accent hover:bg-accent-hover [&_svg]:size-[17px]",
);

function Privacy() {
  return (
    <p className="mt-3 flex items-start gap-2 text-[12.5px] text-muted [&_svg]:size-3.5 [&_svg]:shrink-0">
      <LockIcon />
      <span>
        Your progress and notes stay private. Posters you uploaded or chose are
        shared with the titles.
      </span>
    </p>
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
  // Turning ranking off, when people follow the group: said first, here.
  const [unranking, setUnranking] = useState(false);
  const [copied, setCopied] = useState(false);
  const entriesId = useId();
  const sourcesId = useId();
  const ownId = useId();
  const findableId = useId();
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
          <OrderChoice value={chosenOrder} onChange={setChosenOrder} />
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
        <Privacy />
      </>
    );
  }

  return (
    <>
      <p className="mt-2.5 text-[13.5px] leading-normal text-secondary">
        Anyone signed in with this link can see the titles in {group}.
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
            sheet ? "h-[46px]" : "h-10",
          )}
        />
        <button
          type="button"
          onClick={copy}
          className={cn(
            primary,
            "shrink-0 px-3.5 text-[13.5px] [&_svg]:size-[15px]",
            sheet ? "h-[46px]" : "h-10",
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
      <StatTiles
        id={token}
        imports={imports}
        followers={followers}
        hearts={hearts}
      />
      <KindSwitch value={kind ?? "recommendations"} onChange={onKind} />
      {kind === "series" ? (
        <OrderChoice value={order ?? "custom"} onChange={onOrder} />
      ) : (
        <div className="mt-3 rounded-[12px] bg-hover px-3 py-2.5">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p
                id={rankedId}
                className="text-[13px] font-semibold text-primary"
              >
                Ranked list
              </p>
              <Stack
                className="mt-0.5 text-[12px] leading-snug text-muted"
                active={ranked ? 0 : 1}
              >
                {[
                  <p key="r">
                    {`A ranking, like a top 10: people who add it get the numbers, and keep your order while linked.${followers > 0 ? " If you reorder it, they are asked to use your new order." : ""}`}
                  </p>,
                  <p key="l">
                    Loose picks: people who add it get no numbers and can
                    reorder freely.
                  </p>,
                ]}
              </Stack>
            </div>
            <Switch
              checked={ranked}
              onCheckedChange={(on) => {
                if (!on && followers > 0) setUnranking(true);
                else onRanked(on);
              }}
              aria-labelledby={rankedId}
            />
          </div>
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
      <div className="mt-3 flex items-center gap-3 rounded-[12px] bg-hover px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p id={ownId} className="text-[13px] font-semibold text-primary">
            Include my own titles
          </p>
          <p className="mt-0.5 text-[12px] leading-snug text-muted">
            {ownCount > 0
              ? `${ownCount} ${ownCount === 1 ? "title was" : "titles were"} typed in by you. `
              : "None of the titles was typed in with Add your own yet. Collections stay private. "}
            Only the name, type, year and number of episodes or chapters go out.
            Progress and notes stay private. Copies get them as titles of their
            own, with your type made for them if you made one.
          </p>
        </div>
        <Switch
          checked={withOwn}
          onCheckedChange={onWithOwn}
          aria-labelledby={ownId}
        />
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-[12px] bg-hover px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p id={findableId} className="text-[13px] font-semibold text-primary">
            Show in Add → Group
          </p>
          <Stack
            className="mt-0.5 text-[12px] leading-snug text-muted"
            active={
              held === "words" ? 0 : held === "reported" ? 1 : findable ? 2 : 3
            }
          >
            {[
              <p key="w">
                A name here isn’t allowed in public listings. Rename it to list
                this group.
              </p>,
              <p key="r">
                This group was reported, so it isn’t listed while it’s reviewed.
              </p>,
              <p key="f">
                Others can find it by name and on their dashboard. Turn this off
                to share it privately, by link only.
              </p>,
              <p key="n">
                Only people you send the link to can find it. Turn this on to
                share this group publicly.
              </p>,
            ]}
          </Stack>
        </div>
        <Switch
          checked={findable}
          onCheckedChange={onFindable}
          disabled={Boolean(held)}
          aria-labelledby={findableId}
        />
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-[12px] bg-hover px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p id={entriesId} className="text-[13px] font-semibold text-primary">
            Include entries I add
          </p>
          <p className="mt-0.5 text-[12px] leading-snug text-muted">
            Chapters, episodes and films you added. Followers get them from
            their refresh button.
          </p>
        </div>
        <Switch
          checked={withEntries}
          onCheckedChange={onWithEntries}
          aria-labelledby={entriesId}
        />
      </div>
      <div className="mt-3 flex items-center gap-3 rounded-[12px] bg-hover px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <p id={sourcesId} className="text-[13px] font-semibold text-primary">
            Include where-to-watch and read links
          </p>
          <p className="mt-0.5 text-[12px] leading-snug text-muted">
            {linked > 0
              ? `${linked} of ${sharable} ${sharable === 1 ? "title has" : "titles have"} a link. `
              : "None of the titles has a link yet. "}
            Only the link in each title&apos;s &ldquo;Where you watch or
            read&rdquo; tab. Notes stay private. Copies get it in the same tab.
          </p>
        </div>
        <Switch
          checked={withSources}
          onCheckedChange={onWithSources}
          aria-labelledby={sourcesId}
        />
      </div>
      {pending?.dirty && <SaveBar pending={pending} sheet={sheet} />}
      <UnlistedNote other={listed} />
      <Privacy />
      <div className={cn("mt-3", !sheet && "border-t border-border pt-2.5")}>
        <button
          type="button"
          onClick={onStop}
          className={cn(
            ring,
            "flex items-center gap-2 font-semibold text-danger [&_svg]:size-4",
            "hover:bg-[color-mix(in_srgb,var(--danger)_10%,transparent)]",
            sheet
              ? "h-[46px] w-full justify-center rounded-[12px] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] text-[14px]"
              : "h-9 rounded-[10px] px-2.5 text-[13.5px]",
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
}: {
  value: GroupKind;
  onChange: (kind: GroupKind) => void;
}) {
  const label = useId();
  return (
    <SettingCard icon={<LayersIcon />} title="This group is" titleId={label}>
      <Segmented
        items={KIND_SEGMENTS}
        value={value}
        onChange={onChange}
        labelledBy={label}
      />
      <Hint>{KIND_HINTS[value]}</Hint>
    </SettingCard>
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
}: {
  value: SeriesOrder;
  onChange: (order: SeriesOrder) => void;
}) {
  const label = useId();
  return (
    <SettingCard icon={<ListIcon />} title="How is it ordered?" titleId={label}>
      <Segmented
        items={ORDER_SEGMENTS}
        value={value}
        onChange={onChange}
        labelledBy={label}
      />
      <Hint>{ORDER_HINTS[value]}</Hint>
    </SettingCard>
  );
}

/** Three stat tiles under the link row: imported, still following, likes. */
function StatTiles({
  id,
  imports,
  followers,
  hearts,
}: {
  id: string;
  imports: number;
  followers: number;
  hearts: number;
}) {
  const tiles = [
    {
      label: "Imported",
      n: imports,
      tip: "People who added a copy to their library",
      icon: <DownloadIcon />,
      chip: "bg-(--soft2) text-(--accent-strong)",
    },
    {
      label: "Still following",
      n: followers,
      tip: "Copies that still get your updates",
      icon: <RefreshIcon />,
      chip: "bg-(--follow-bg) text-(--follow-text)",
    },
    {
      label: "Likes",
      n: hearts,
      tip: "People who liked this group",
      icon: <HeartIcon />,
      chip: "bg-(--heart-bg) text-(--heart-text)",
    },
  ];
  const none = imports === 0 && followers === 0 && hearts === 0;
  return (
    <>
      <ul
        role="list"
        // Equal thirds, but a column grows once its number needs the room.
        className="mt-3.5 grid grid-cols-[repeat(3,minmax(auto,1fr))] gap-2"
      >
        {tiles.map((t) => (
          <Tip
            key={t.label}
            tap
            label={`${t.n.toLocaleString()} ${t.label.toLowerCase()}`}
            detail={t.tip}
          >
            <li
              role="listitem"
              tabIndex={0}
              aria-label={`${t.n.toLocaleString()} ${t.label}. ${t.tip}`}
              className="cursor-default rounded-[14px] bg-tint px-2.5 pt-2.5 pb-[9px] shadow-[inset_0_0_0_1px_var(--border)] outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
            >
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-lg [&_svg]:size-3.5",
                    t.n === 0 ? "bg-hover text-muted" : t.chip,
                  )}
                >
                  {t.icon}
                </span>
                <span
                  className={cn(
                    "text-[22px] leading-none font-bold tracking-[-0.02em] whitespace-nowrap tabular-nums",
                    t.n === 0 ? "text-muted" : "text-primary",
                  )}
                >
                  <CountUp value={t.n} id={`${id}:${t.label}`} />
                </span>
              </div>
              <p className="mt-[5px] text-[12px] leading-[1.25] font-medium text-secondary">
                {t.label}
              </p>
            </li>
          </Tip>
        ))}
      </ul>
      {none && (
        <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-snug text-muted [&_svg]:mt-px [&_svg]:size-3.5 [&_svg]:shrink-0">
          <InfoIcon />
          Nobody has imported this group yet. Share the link to get started.
        </p>
      )}
    </>
  );
}
