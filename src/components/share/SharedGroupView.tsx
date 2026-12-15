import { kindLine } from "@/lib/groupKind";
import { RankedBadge } from "@/components/shared-groups/RankedBadge";
import { Marquee } from "@/components/ui/Marquee";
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

  // The kinds of title in it. Beside the title's line from a tablet up; under it on a
  // phone.
  const typeChips = (className: string) => (
    <ul className={cn("flex flex-wrap gap-[5px]", className)}>
      {kinds.map((kind) => (
        <li
          key={kind.type}
          className="flex h-6 items-center gap-1 rounded-sm bg-hover px-[9px] text-[12.5px] font-semibold text-secondary"
        >
          <b className="font-bold text-primary">{kind.count}</b>
          {kind.word}
        </li>
      ))}
    </ul>
  );

  return (
    <main className="mx-auto flex w-full flex-col px-3.5 pt-5 pb-5 min-[720px]:w-[90%] min-[720px]:px-0 min-[720px]:pt-9 min-[720px]:pb-8">
      {/* The way back sits at the right, outside the card. */}
      <div className="flex items-center justify-end gap-3">
        <BackButton />
      </div>

      <header className="mt-3.5 grid grid-cols-[104px_minmax(0,1fr)] gap-x-3.5 gap-y-2 rounded-lg border border-border bg-surface p-3 shadow-(--shadow-entry) max-[499.98px]:grid-cols-[92px_minmax(0,1fr)] min-[900px]:grid-cols-[208px_minmax(0,1fr)_auto] sm:gap-x-5 sm:gap-y-0 sm:p-4 sm:max-[899.98px]:grid-cols-[208px_minmax(0,1fr)] sm:max-[796.98px]:grid-cols-[152px_minmax(0,1fr)]">
        {titles.length > 0 && (
          <span className="relative col-start-1 row-start-1 block min-h-[140px] w-[104px] self-stretch max-[499.98px]:min-h-[124px] max-[499.98px]:w-[92px] sm:row-span-3 sm:min-h-[176px] sm:w-[208px] sm:max-[796.98px]:min-h-[140px] sm:max-[796.98px]:w-[152px]">
            <HeroCover covers={titles} className="size-full" />
            <CoverNote group={group} />
          </span>
        )}
        {/* Beside the cover: what it is called. */}
        <div className="col-start-2 row-start-1 min-w-0 self-start max-sm:pr-[4.25rem] sm:max-[899.98px]:pr-[4.25rem]">
          <p className="text-[11.5px] leading-3 font-bold tracking-[0.05em] text-muted uppercase">
            {group.kind === "recommendations" && group.ranked ? (
              // "Ranked" is a badge, in the look the sharer's one had.
              <span className="inline-flex items-center gap-1.5">
                Shared recommendations
                <RankedBadge label="Ranked" className="-my-1.5" />
              </span>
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
          <h1 className="mt-2 text-[18px] leading-6 font-bold tracking-tight text-primary max-[499.98px]:text-[14.5px] min-[1024px]:text-[26px] min-[1024px]:leading-8">
            {/* One line; a longer name slides to its end and back. */}
            <Marquee>{group.name}</Marquee>
          </h1>
          {/* Two lines on a phone, with room for the heart beside them. */}
          <div className="mt-[3px] flex flex-col items-start gap-0.5 text-[14px] text-muted sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:max-[899.98px]:gap-y-1.5">
            {count(titles.length, "title")}
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-border max-sm:hidden"
            />
            <span className="inline-flex items-center gap-1 [&_svg]:size-3.5">
              <DownloadIcon />
              Imported {compactCount(imports)}{" "}
              {imports === 1 ? "time" : "times"}
            </span>
            {typeChips("max-sm:mt-1.5")}
          </div>
          <BasedOn name={group.basedOn} className="mt-1" />
        </div>
        {/* Below the title; on a phone the full width, under the cover. */}
        <div className="col-span-2 col-start-1 row-start-2 flex min-w-0 flex-col max-sm:mt-1.5 min-[900px]:col-span-2 sm:col-span-1 sm:col-start-2">
          <CreatorPill
            compact
            sharer={sharer}
            at={group.sharedAt}
            you={group.mine}
            className="sm:mt-3"
          />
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
          <div className="col-span-2 col-start-1 row-start-3 mt-0.5 sm:col-span-1 sm:col-start-2 sm:mt-3 sm:justify-self-start">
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
