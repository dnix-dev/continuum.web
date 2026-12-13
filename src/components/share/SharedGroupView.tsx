import Link from "next/link";
import { BackButton } from "@/components/share/BackButton";
import { ReportGroup } from "@/components/share/ReportGroup";
import { HeartButton } from "@/components/share/HeartButton";
import { ImportGroup } from "@/components/share/ImportGroup";
import { DescriptionCard } from "@/components/group/DescriptionCard";
import { SharedTitles } from "@/components/share/SharedTitles";
import { CreatorPill } from "@/components/share/CreatorPill";
import type { LibraryLayout } from "@/components/views/useLibraryLayout";
import { BasedOn } from "@/components/shared-groups/BasedOn";
import { CoverNote } from "@/components/shared-groups/CoverNote";
import { FanCover } from "@/components/shared-groups/FanCover";
import { DownloadIcon, LayersIcon, InfoIcon } from "@/components/ui/icons";
import { kindParts } from "@/lib/kindsLine";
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

  return (
    <main className="mx-auto flex w-full flex-col px-3.5 pt-5 pb-5 min-[720px]:w-[90%] min-[720px]:px-0 min-[720px]:pt-9 min-[720px]:pb-8">
      {/* The way back sits at the right, outside the card. */}
      <div className="flex items-center justify-end gap-3">
        <BackButton />
      </div>

      <header className="mt-3.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 gap-y-3 rounded-lg border border-border bg-surface p-3.5 shadow-(--shadow-entry) min-[720px]:grid-cols-[auto_minmax(0,1fr)_auto] min-[720px]:gap-x-5 min-[720px]:gap-y-0 min-[720px]:p-4">
        {titles.length > 0 && (
          <span className="relative block w-[136px] self-start min-[720px]:row-span-2 min-[720px]:w-auto min-[720px]:shrink-0">
            <FanCover covers={titles} view="hero" />
            <CoverNote group={group} />
          </span>
        )}
        {/* Beside the covers: what it is called. */}
        <div className="min-w-0 self-center min-[720px]:self-start">
          <p className="text-[11.5px] leading-3 font-bold tracking-[0.05em] text-muted uppercase">
            Shared group
          </p>
          <h1 className="mt-1 line-clamp-2 text-base leading-6 font-bold tracking-tight break-words text-primary min-[1024px]:text-[26px] min-[1024px]:leading-8">
            {group.name}
          </h1>
          <p className="mt-[3px] flex flex-wrap items-center gap-2 text-[14px] text-muted">
            {count(titles.length, "title")}
            <span
              aria-hidden="true"
              className="size-1 rounded-full bg-border"
            />
            <span className="inline-flex items-center gap-1 [&_svg]:size-3.5">
              <DownloadIcon />
              Imported {count(imports, "time")}
            </span>
            <HeartButton
              key={`${group.hearts}:${group.hearted}`}
              token={token}
              hearts={group.hearts}
              hearted={group.hearted}
              own={group.mine}
              className="-my-1.5"
            />
          </p>
          <BasedOn name={group.basedOn} className="mt-1" />
        </div>
        {/* Below the title; on a phone the full width, under the covers. */}
        <div className="col-span-2 flex min-w-0 flex-col min-[720px]:col-span-1 min-[720px]:col-start-2 min-[720px]:row-start-2">
          <CreatorPill
            sharer={sharer}
            at={group.sharedAt}
            you={group.mine}
            className="min-[720px]:mt-3"
          />
          {group.description && (
            <div className="mt-3 min-w-0 self-stretch">
              <DescriptionCard text={group.description} plain />
            </div>
          )}
          <ul className="mt-3 flex flex-wrap gap-[5px]">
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
          {group.mine && (
            <p className="pt-3.5 text-sm text-secondary">
              It is already in your library.
            </p>
          )}
        </div>
        {canAdd && (
          <div className="col-span-2 min-[720px]:col-span-1 min-[720px]:col-start-3 min-[720px]:row-start-1 min-[720px]:self-start">
            <ImportGroup
              token={token}
              group={group.name}
              sharer={sharer.name}
              addedGroupId={group.addedGroupId}
            />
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
