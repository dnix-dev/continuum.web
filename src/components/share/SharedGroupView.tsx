import { kindLine } from "@/lib/groupKind";
import { Marquee } from "@/components/ui/Marquee";
import { FitLine } from "@/components/share/FitLine";
import { RankedBadge } from "@/components/shared-groups/RankedBadge";
import { cn } from "@/lib/cn";
import Link from "next/link";
import { BackButton } from "@/components/share/BackButton";
import { ReportGroup } from "@/components/share/ReportGroup";
import { HeartButton } from "@/components/share/HeartButton";
import { HoldsNote } from "@/components/share/HoldsNote";
import { ImportGroup } from "@/components/share/ImportGroup";
import { DescriptionCard } from "@/components/group/DescriptionCard";
import { SharedTitles } from "@/components/share/SharedTitles";
import { CreatorPill } from "@/components/share/CreatorPill";
import { SharedDate } from "@/components/share/SharedDate";
import type { LibraryLayout } from "@/components/views/useLibraryLayout";
import { BasedOn } from "@/components/shared-groups/BasedOn";
import { CoverNote } from "@/components/shared-groups/CoverNote";
import { HeroCover } from "@/components/shared-groups/HeroCover";
import { DownloadIcon, LayersIcon, InfoIcon } from "@/components/ui/icons";
import { kindParts } from "@/lib/kindsLine";
import { compactCount } from "@/lib/hearts";
import { viewToHash } from "@/lib/viewUrl";
import type { SharedGroup } from "@/server/sharing/shared";

const count = (n: number, word: string) =>
  `${n} ${n === 1 ? word : `${word}s`}`;

/** A shared group as a signed-in visitor sees it: titles only, no progress. */
export function SharedGroupView({
  token,
  group,
  layout,
}: {
  token: string;
  group: SharedGroup;
  layout?: LibraryLayout;
}) {
  const { sharer, titles, imports } = group;
  const kinds = kindParts(
    [...new Set(titles.map((title) => title.type))].map((type) => ({
      type,
      count: titles.filter((title) => title.type === type).length,
    })),
  );
  const canAdd = !group.mine && titles.length > 0;
  // What the cover's note says, as the note itself decides: a group of the
  // same name, or one that already has every title. Nothing once it's added.
  const note = group.added
    ? undefined
    : group.sameName
      ? "name"
      : group.identicalGroup
        ? "same"
        : undefined;

  // The kinds of title in it. Beside the title's line from a tablet up; under it on a
  // phone.
  const chips = kinds.map((kind) => (
    <li
      key={kind.type}
      className="flex h-6 items-center gap-1 rounded-sm bg-hover px-[9px] text-[12.5px] font-semibold text-secondary"
    >
      <b className="font-bold text-primary">{kind.count}</b>
      {kind.word}
    </li>
  ));

  return (
    <main className="mx-auto flex w-full flex-col px-3.5 pt-5 pb-5 min-[720px]:w-[90%] min-[720px]:px-0 min-[720px]:pt-9 min-[720px]:pb-8">
      {/* The way back sits at the right, outside the card. */}
      <div className="flex items-center justify-end gap-3">
        <BackButton />
      </div>

      <header
        className={cn(
          // The cover's width below 640px: wider when a note sits on it, so the
          // note is on the posters and not out beside them.
          "[--cover-w:104px] max-[499.98px]:[--cover-w:92px]",
          note === "name" &&
            "max-[639.98px]:[--cover-w:136px] max-[499.98px]:[--cover-w:136px]",
          note === "same" &&
            "max-[639.98px]:[--cover-w:104px] max-[499.98px]:[--cover-w:100px]",
          "mt-3.5 grid grid-cols-[var(--cover-w)_minmax(0,1fr)] gap-x-3.5 gap-y-2 rounded-lg border border-border bg-surface p-3 shadow-(--shadow-entry) min-[900px]:grid-cols-[208px_minmax(0,1fr)_auto] sm:gap-x-5 sm:gap-y-0 sm:p-4 sm:max-[899.98px]:grid-cols-[208px_minmax(0,1fr)] sm:max-[796.98px]:grid-cols-[152px_minmax(0,1fr)]",
        )}
      >
        {titles.length > 0 && (
          <span className="relative col-start-1 row-start-1 block min-h-[140px] w-(--cover-w) self-stretch max-[499.98px]:min-h-[124px] sm:row-span-3 sm:min-h-[176px] sm:w-[208px] sm:max-[796.98px]:min-h-[140px] sm:max-[796.98px]:w-[152px]">
            <HeroCover covers={titles} className="size-full" />
            <CoverNote
              group={group}
              className="max-[796.98px]:w-max max-[796.98px]:max-w-none max-[639.98px]:top-1.5 max-[639.98px]:left-1.5 max-[639.98px]:h-[22px] max-[639.98px]:gap-1 max-[639.98px]:px-1.5 max-[639.98px]:text-[10.5px] max-[459.98px]:h-[22px] max-[459.98px]:px-1.5 max-[459.98px]:text-[10.5px] max-[639.98px]:[&_svg]:size-3"
            />
          </span>
        )}
        {/* Beside the cover: what it is called. */}
        <div className="col-start-2 row-start-1 min-w-0 self-start max-sm:flex max-sm:flex-col max-sm:self-stretch max-sm:pr-11 sm:max-[899.98px]:pr-[4.25rem]">
          <p className="text-[11.5px] leading-3 font-bold tracking-[0.05em] text-muted uppercase max-[639.98px]:tracking-[0.02em]">
            {group.kind === "recommendations" && group.ranked ? (
              // "Ranked" is a badge, in the look the sharer's one had.
              // One line at its size while it fits; below 640px it shrinks only
              // as far as it takes not to reach the heart beside it.
              <FitLine max={9} min={5}>
                <span className="inline-flex max-w-full flex-wrap items-center gap-x-1.5 gap-y-1 max-[639.98px]:flex-nowrap max-[639.98px]:gap-[0.4em]">
                  Shared recommendations
                  <RankedBadge
                    label="Ranked"
                    className="-my-1.5 max-[639.98px]:-my-1 max-[639.98px]:h-[1.8em] max-[639.98px]:gap-[0.25em] max-[639.98px]:px-[0.45em] max-[639.98px]:[font-size:inherit] max-[639.98px]:tracking-[0.02em] max-[639.98px]:[&_svg]:size-[1.1em]"
                  />
                </span>
              </FitLine>
            ) : (
              <>
                Shared{" "}
                {kindLine(group.kind, {
                  order: group.seriesOrder,
                  ranked: group.ranked,
                }).toLowerCase()}
              </>
            )}
          </p>
          <h1 className="mt-2 text-[18px] leading-6 font-bold tracking-tight text-primary min-[1024px]:text-[26px] min-[1024px]:leading-8">
            {/* Up to two lines at every width, then an ellipsis. */}
            <span className="-mb-[0.2em] line-clamp-2 pb-[0.2em] [overflow-wrap:anywhere]">
              {group.name}
            </span>
          </h1>
          {/* Two lines on a phone, with room for the heart beside them. */}
          <div className="mt-[3px] flex flex-col items-start gap-0.5 text-[14px] text-muted max-sm:mt-auto max-sm:pt-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:max-[899.98px]:gap-y-1.5">
            {/* The count and the day it was shared stay together, on a phone too. */}
            <span className="inline-flex items-center gap-2">
              {count(titles.length, "title")}
              {group.sharedAt !== undefined && (
                <>
                  <span
                    aria-hidden="true"
                    className="size-1 rounded-full bg-border"
                  />
                  <SharedDate at={group.sharedAt} />
                </>
              )}
            </span>
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-border max-sm:hidden"
            />
            <span className="inline-flex items-center gap-1 [&_svg]:size-3.5">
              <DownloadIcon />
              Imported {compactCount(imports)}{" "}
              {imports === 1 ? "time" : "times"}
            </span>
          </div>
          {/* The kinds of title, under the count, on one line that slides to its
              end and back when it is longer than its room. */}
          <div className="mt-1.5 min-w-0">
            <Marquee>
              <ul className="flex w-max gap-[5px]">{chips}</ul>
            </Marquee>
          </div>
        </div>
        {/* Below the title; on a phone the full width, under the cover. */}
        <div className="col-span-2 col-start-1 row-start-2 flex min-w-0 flex-col max-sm:mt-0 min-[900px]:col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-2">
          {/* Who shared it, and beside it what it is based on. */}
          <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1.5 sm:mt-3">
            <CreatorPill compact sharer={sharer} you={group.mine} />
            <BasedOn name={group.basedOn} className="max-w-full" />
          </div>
          {group.description && (
            <div className="mt-3 min-w-0 self-stretch">
              <DescriptionCard text={group.description} plain />
            </div>
          )}
          {group.mine && (
            <p className="pt-3.5 text-sm text-secondary">
              It is already in your library.
            </p>
          )}
        </div>
        {/* The heart: in the title's corner on a phone, at the end of the
            action row on a tablet, and top of the right column on a desktop. */}
        <HeartButton
          key={`${group.hearts}:${group.hearted}`}
          token={token}
          hearts={group.hearts}
          hearted={group.hearted}
          own={group.mine}
          round
          className="col-start-2 row-start-1 self-start justify-self-end min-[900px]:col-start-3"
        />
        {/* The action: full width on a phone; under the words from a tablet up. */}
        {canAdd && (
          <div className="col-span-2 col-start-1 row-start-3 mt-0.5 sm:col-span-1 sm:col-start-2 sm:row-start-3 sm:mt-3 sm:justify-self-start">
            {group.holdsGroup ? (
              <HoldsNote group={group.holdsGroup} />
            ) : (
              <ImportGroup
                token={token}
                group={group.name}
                sharer={sharer.name}
                addedGroupId={group.addedGroupId}
              />
            )}
          </div>
        )}
      </header>

      {titles.length === 0 ? (
        <p className="mt-[18px] rounded-[14px] bg-tint p-4 text-sm text-secondary">
          Nothing is shared in this group.
        </p>
      ) : (
        <SharedTitles
          titles={titles}
          mine={group.mine}
          drawn={layout}
          numbered={group.ranked}
        />
      )}

      <Link
        href={
          group.addedGroupId
            ? `/app${viewToHash({ name: "group", id: group.addedGroupId })}`
            : "/app"
        }
        className="mt-4 flex items-center gap-3 rounded-[16px] bg-(--cover-wash) px-3.5 py-3 text-[13.5px] text-secondary shadow-[inset_0_0_0_1px_var(--accent-line)] outline-none hover:bg-(--cover-glow) focus-visible:shadow-[0_0_0_3px_var(--ring)]"
      >
        <span
          aria-hidden="true"
          className="flex size-8 shrink-0 items-center justify-center rounded-[10px] bg-surface text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] [&_svg]:size-4"
        >
          <LayersIcon />
        </span>
        <span>
          <span className="font-semibold text-accent-hover underline underline-offset-2">
            Open Continuum
          </span>{" "}
          to track these titles yourself.
        </span>
      </Link>
      {/* What adding does and doesn't bring over, with the report beside it. */}
      {!group.mine && (
        <div className="mt-4 flex flex-col gap-3 px-1 min-[640px]:flex-row min-[640px]:items-center min-[640px]:justify-between min-[640px]:gap-4">
          {canAdd && (
            <p className="flex min-w-0 items-start gap-2 text-[13px] leading-[1.45] text-muted [&_svg]:mt-0.5 [&_svg]:size-4 [&_svg]:shrink-0">
              <InfoIcon />
              <span>
                Only the titles are shared, not{" "}
                <b className="font-semibold text-primary">{sharer.name}</b>
                &apos;s{" "}
                {group.addedEntries
                  ? "progress or notes. If you follow them, updates later can also add chapters, episodes and films they added."
                  : "progress, notes or self-added chapters. Updates later add new titles only."}
              </span>
            </p>
          )}
          <ReportGroup token={token} />
        </div>
      )}
    </main>
  );
}
