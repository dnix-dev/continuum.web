import Link from "next/link";
import {
  CheckIcon,
  ChevronRightIcon,
  DownloadIcon,
} from "@/components/ui/icons";
import { BasedOn } from "@/components/shared-groups/BasedOn";
import { cn } from "@/lib/cn";
import { kindLine } from "@/lib/groupKind";
import type { GroupKind, SeriesOrder } from "@/lib/libraryOps";
import { compactCount, heartsShown } from "@/lib/hearts";
import { kindsLine } from "@/lib/kindsLine";
import type { SharedGroupHit } from "@/server/sharing/searchGroups";
import { CoverNote } from "./CoverNote";
import { GroupIncludes } from "./GroupIncludes";
import { FanCover } from "./FanCover";
import { KindChips } from "./KindChips";
import { Marquee } from "@/components/ui/Marquee";
import { rememberForReturn } from "@/lib/sharedReturn";

const times = (n: number) => `${n} ${n === 1 ? "time" : "times"}`;

// The whole entry lifts with an accent ring, under the pointer or the keyboard.
const frame =
  "group/entry relative border border-border bg-surface shadow-(--shadow-entry) transition-[box-shadow,border-color] duration-(--dur-fast) hover:border-(--accent-line) hover:shadow-(--shadow-entry-hover) has-[a:focus-visible]:border-(--accent-line) has-[a:focus-visible]:shadow-(--shadow-entry-hover) motion-reduce:transition-none";

// Looks like a button, but the entry's one link is the title.
const open =
  "flex shrink-0 items-center gap-1 bg-hover font-semibold whitespace-nowrap text-primary transition-colors duration-(--dur-fast) group-hover/entry:bg-accent group-hover/entry:text-on-accent motion-reduce:transition-none [&_svg]:size-3.5";

/** The button's place once the group is theirs: it says so, quietly. */
const done =
  "flex shrink-0 items-center gap-1 bg-(--cover-wash) font-semibold whitespace-nowrap text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] [&_svg]:size-3.5";

function OpenMark({
  added,
  label,
  className,
}: {
  added: boolean;
  label: string;
  className: string;
}) {
  return (
    <span aria-hidden="true" className={cn(added ? done : open, className)}>
      {added && <CheckIcon />}
      {added ? "Added" : label}
      {!added && <ChevronRightIcon />}
    </span>
  );
}

const footer =
  "flex items-center gap-2.5 border-t border-border text-[12.5px] text-muted";

function Author({
  name,
  picture,
  lead,
}: {
  name: string;
  /** Their picture, when they have one; the first letter stands in otherwise. */
  picture?: { src: string };
  lead?: string;
}) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {picture ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={picture.src}
          alt=""
          className="size-5 shrink-0 rounded-full bg-hover object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="flex size-5 shrink-0 items-center justify-center rounded-full bg-(--soft2) text-[11px] font-bold text-accent-hover"
        >
          {name.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="min-w-0">
        <Marquee>
          {lead && `${lead} `}
          <b className="font-semibold text-primary">{name}</b>
        </Marquee>
      </span>
    </span>
  );
}

/** How many hearts, once there are a few; nothing before. */
/** The heart count on a cover, top right of the posters; smaller on a row's. */
function CoverHearts({
  count,
  small = false,
}: {
  count: number;
  small?: boolean;
}) {
  const shown = heartsShown(count);
  if (shown === undefined) return null;
  return (
    <span
      className={cn(
        "pointer-events-none absolute z-10 inline-flex items-center rounded-full bg-(--pill-bg-solid) font-semibold text-(--pill-ink) shadow-(--shadow-deck-pill)",
        small
          ? "top-1 right-1 h-6 gap-1 px-1.5 text-[11.5px]"
          : "top-2 right-2 h-7 gap-1.5 px-2.5 text-[12.5px] max-[459.98px]:top-1.5 max-[459.98px]:right-1.5 max-[459.98px]:h-6 max-[459.98px]:gap-1 max-[459.98px]:px-2 max-[459.98px]:text-[11.5px] max-[459.98px]:[&_svg]:size-3",
      )}
    >
      <svg
        width={small ? 12 : 14}
        height={small ? 12 : 14}
        viewBox="0 0 24 24"
        fill="currentColor"
        aria-hidden="true"
        className="text-pick"
      >
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 2.9 5 6.2 5c2 0 3.6 1.1 4.4 2.6h2.8C14.2 6.1 15.8 5 17.8 5c3.3 0 5.3 3.4 3.8 6.8C19.5 16.4 12 21 12 21z" />
      </svg>
      {compactCount(shown)}
      <span className="sr-only"> likes</span>
    </span>
  );
}

/** How many, picked out from the words around it. */
function Count({ children }: { children: React.ReactNode }) {
  return (
    <b className="font-bold text-accent-hover [font-variant-numeric:tabular-nums]">
      {children}
    </b>
  );
}

function Imports({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap [&_svg]:size-3.5">
      {/* As wide as the initial above it, so the words line up. */}
      <span aria-hidden="true" className="flex w-5 justify-center">
        <DownloadIcon />
      </span>
      {children}
    </span>
  );
}

/** Series or Recommendations, over the name. */
function KindLabel({
  kind,
  order,
  ranked,
}: {
  kind: GroupKind;
  order?: SeriesOrder;
  ranked?: boolean;
}) {
  return (
    <p className="mb-0.5 text-[10.5px] leading-3 font-bold tracking-[0.06em] text-accent uppercase max-[459.98px]:text-[10px]">
      {kindLine(kind, { order, ranked })}
    </p>
  );
}

function Title({
  group,
  className,
}: {
  group: SharedGroupHit;
  className: string;
}) {
  return (
    <h3 className={cn("min-w-0 font-bold tracking-[-0.005em]", className)}>
      <Link
        href={`/share/${group.token}`}
        onClick={rememberForReturn}
        title={group.name}
        aria-label={`Open ${group.name}, ${kindsLine(group.kinds).replaceAll(" · ", ", ")}, shared by ${group.sharer.name}, imported ${times(group.imports)}${heartsShown(group.hearts) ? `, ${group.hearts} likes` : ""}${group.includes ? `, includes ${group.includes.title}${group.includes.more > 0 ? ` and ${group.includes.more} more` : ""}` : ""}${group.added ? ", already in your library" : group.sameName ? `, you have a group with this name; adds ${group.sameName.fresh} new` : group.identicalGroup ? `, same titles as your ${group.identicalGroup} group` : ""}`}
        // Stretched over the whole entry, and above its other positioned parts
        // (the chips), so a click anywhere on it opens the group.
        className="block min-w-0 outline-none after:absolute after:inset-0 after:z-[1]"
      >
        <Marquee>{group.name}</Marquee>
      </Link>
    </h3>
  );
}

/** One shared group as a card. */
export function SharedGroupCard({ group }: { group: SharedGroupHit }) {
  return (
    <div
      className={cn(
        frame,
        "flex h-full min-w-0 flex-col rounded-lg p-3 max-[619.98px]:p-2",
      )}
    >
      <div className="relative">
        <FanCover covers={group.covers} view="grid" />
        <CoverNote group={group} />
        <CoverHearts count={group.hearts} />
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3 pb-1 max-[619.98px]:px-0.5 max-[619.98px]:pt-2 max-[619.98px]:pb-0">
        <KindLabel
          kind={group.kind}
          order={group.seriesOrder}
          ranked={group.ranked}
        />
        <Title
          group={group}
          className="text-[16px] max-[619.98px]:text-[14.5px]"
        />
        {/* One line; with none, the space stays so the cards line up. */}
        <p
          aria-hidden={group.description ? undefined : true}
          className="mt-1.5 line-clamp-1 min-h-[calc(13px*1.375)] text-[13px] leading-snug break-words text-secondary max-[619.98px]:mt-1"
        >
          {group.description}
        </p>
        <GroupIncludes
          includes={group.includes}
          className="mt-2 max-[619.98px]:mt-1.5"
        />
        <KindChips
          kinds={group.kinds}
          compact
          className="mt-2 max-[619.98px]:mt-1.5"
        />
        <BasedOn name={group.basedOn} className="mt-2 max-[619.98px]:mt-1.5" />
        <div
          className={cn(
            footer,
            // On a phone the cards are half the width: who, then the button under.
            "mt-3 pt-3 max-[719.98px]:flex-col max-[719.98px]:items-stretch max-[619.98px]:mt-2 max-[619.98px]:gap-2 max-[619.98px]:pt-2",
          )}
        >
          {/* Who, and under that how many times, as in the list. */}
          <div className="mr-auto flex min-w-0 flex-col gap-[3px]">
            <Author
              name={group.sharer.name}
              picture={group.sharer.picture}
              lead="by"
            />
            <span className="flex items-center gap-3">
              <Imports>
                Imported <Count>{compactCount(group.imports)}x</Count>
              </Imports>
            </span>
          </div>
          <OpenMark
            added={group.added}
            label="Open group"
            // As in the list: one width for both, so Open group and Added line up.
            className="h-10 w-[128px] justify-center rounded-md px-4 text-[14px] max-[719.98px]:w-full max-[459.98px]:h-8 max-[459.98px]:rounded-[10px] max-[459.98px]:px-3 max-[459.98px]:text-[13px]"
          />
        </div>
      </div>
    </div>
  );
}

/** One shared group as a row; on a phone its details go on a second line. */
export function SharedGroupRow({ group }: { group: SharedGroupHit }) {
  return (
    <div
      className={cn(
        frame,
        "flex items-center gap-x-4 gap-y-3 rounded-[18px] p-3 max-[720px]:flex-wrap min-[720px]:min-h-[88px] min-[720px]:py-2.5 min-[720px]:pr-3.5",
      )}
    >
      <div className="relative shrink-0 self-stretch">
        <FanCover covers={group.covers} view="list" />
        <CoverNote
          group={group}
          small
          crowded={heartsShown(group.hearts) !== undefined}
        />
        <CoverHearts count={group.hearts} small />
      </div>
      <div className="min-w-0 flex-1 max-[720px]:basis-[150px]">
        <KindLabel
          kind={group.kind}
          order={group.seriesOrder}
          ranked={group.ranked}
        />
        <Title group={group} className="text-[15.5px]" />
        {group.description && (
          <p className="mt-0.5 line-clamp-1 text-[13px] break-words text-secondary">
            {group.description}
          </p>
        )}
        <GroupIncludes includes={group.includes} className="mt-1.5" />
        <KindChips kinds={group.kinds} className="mt-1.5" />
        <BasedOn name={group.basedOn} className="mt-1.5" />
      </div>
      <div className="flex w-[150px] shrink-0 flex-col gap-[3px] text-[12.5px] text-muted max-[720px]:hidden">
        <Author
          name={group.sharer.name}
          picture={group.sharer.picture}
          lead="Shared by"
        />
        <span className="flex items-center gap-3">
          <Imports>
            Imported <Count>{compactCount(group.imports)}</Count>{" "}
            {group.imports === 1 ? "time" : "times"}
          </Imports>
        </span>
      </div>
      <OpenMark
        added={group.added}
        label="Open group"
        // One width for both, so the column before it lines up.
        className="h-10 w-[128px] justify-center rounded-md px-4 text-[14px] max-[720px]:hidden"
      />
      <div className={cn(footer, "w-full pt-2.5 min-[720px]:hidden")}>
        <Author name={group.sharer.name} picture={group.sharer.picture} />
        <span className="ml-auto flex shrink-0 items-center gap-2.5">
          Imported {compactCount(group.imports)}×
        </span>
        <OpenMark
          added={group.added}
          label="Open"
          className="h-8 rounded-[10px] px-3 text-[13px]"
        />
      </div>
    </div>
  );
}
