"use client";

import { useState } from "react";
import { MarkNextButton } from "@/components/media/ContinueFrom";
import { Marquee } from "@/components/ui/Marquee";
import { useQuickMark } from "@/components/group/useQuickMark";
import { ContinueList, type ContinueRow } from "@/components/home/ContinueList";
import { TitleLink } from "@/components/home/TitleLink";
import { CARD_COLUMNS } from "@/components/ui/cardColumns";
import { MediaCard, toCardStatus } from "@/components/ui/media-card";
import { NoticeToast } from "@/components/ui/toast/NoticeToast";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import {
  entryParts,
  getLastWatched,
  progressWords,
  unitName,
} from "@/lib/entries";
import { getContinueFrom } from "@/lib/getContinueFrom";
import {
  finishedTitles,
  isStarted,
  newlyAddedTitles,
  unfinishedTitles,
} from "@/lib/home";
import { progressLabel } from "@/lib/progressLabel";
import { timeAgo } from "@/lib/relativeTime";
import { statusOf } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import { typeLabel } from "@/lib/mediaTypes";
import type { Entry, MediaItem } from "@/types/media";
import { EmptyView } from "./EmptyView";
import { LayoutToggle } from "./LayoutToggle";
import { useLayoutChoice } from "./useLibraryLayout";

// Phones take All Library's column width, so two tiles fit a row there.
const TILES =
  "grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] items-start gap-x-[18px] gap-y-[26px] min-[720px]:grid-cols-[repeat(auto-fill,minmax(200px,1fr))]";

/** The dashboard: where you left off, what is newly added, and what you've finished. */
export function HomeView() {
  const { library, groups } = useLibrary();
  const { showView } = useView();
  const quick = useQuickMark();
  // Read once, so what counts as newly added holds still while it is open.
  const [now] = useState(() => Date.now());
  const [layout] = useLayoutChoice("home");
  // Read by screen readers only: the sections below carry the visible headings.
  const heading = <h1 className="sr-only">Dashboard</h1>;
  if (!library.length) {
    return (
      <>
        {heading}
        <EmptyView />
      </>
    );
  }

  const unfinished = unfinishedTitles(library);
  const newlyAdded = newlyAddedTitles(library, now);
  const finished = finishedTitles(library);
  const open = (id: string) => showView({ name: "media", id });
  const typeOf = (item: MediaItem) =>
    [typeLabel(item.type), item.tag].filter(Boolean).join(" · ");

  // "Ch. 3" and "Ep. 3", as the status pill writes them.
  const short = (item: MediaItem, entry: Entry) =>
    entryParts(item.type, entry)
      .code.replace(/^Chapter /, "Ch. ")
      .replace(/^Episode /, "Ep. ");

  // Where it stands and how long ago: "Last read Ch. 3 · 2 hours ago".
  const leftOff = (item: MediaItem) => {
    const progress = progressLabel(item);
    const last = progress.done ? undefined : getLastWatched(item);
    return [
      last
        ? `${progressWords(item.type).last} ${short(item, last)}`
        : progress.text,
      item.progressAt && timeAgo(item.progressAt),
    ]
      .filter(Boolean)
      .join(" · ");
  };

  // What the mark button will mark, once a title is under way: the line before
  // it says the last one marked, which the button alone does not explain.
  const continueFrom = (item: MediaItem) => {
    const next = getContinueFrom(item);
    return next && isStarted(item) && item.entries.length > 1
      ? `Continue from ${short(item, next)}`
      : undefined;
  };

  // One tile for a title: where it stands, how long ago, and a button that
  // marks what is next. A group goes by its name; the tile opens the title,
  // whose page links back to the group.
  const card = (item: MediaItem, size: "md" | "lg", fresh = false) => {
    const { groupId } = item;
    const progress = progressLabel(item);
    const watched = item.entries.filter((entry) => entry.watched).length;
    const started = isStarted(item);
    const view = { name: "media", id: item.id } as const;
    return (
      <>
        <MediaCard
          marqueeTitle
          marqueeMeta
          size={size}
          href={viewToHash(view)}
          onOpen={() => open(item.id)}
          title={groupId ? groups[groupId] : item.title}
          meta={
            started && !fresh
              ? leftOff(item)
              : [
                  typeLabel(item.type),
                  fresh && (item.newEntriesAt ?? 0) > (item.addedAt ?? 0)
                    ? `film added ${timeAgo(item.newEntriesAt!)}`
                    : item.addedAt && `added ${timeAgo(item.addedAt)}`,
                ]
                  .filter(Boolean)
                  .join(" · ")
          }
          coverUrl={item.posterUrl}
          type={item.type}
          status={toCardStatus(statusOf(item.entries))}
          progressLabel={started && !progress.done ? progress.text : undefined}
          progressPct={
            started && item.entries.length
              ? (watched / item.entries.length) * 100
              : undefined
          }
        />
        {continueFrom(item) && (
          <Marquee className="text-[12px] leading-4 font-semibold text-accent-hover">
            {continueFrom(item)}
          </Marquee>
        )}
        {/* Marks what is next, under the tile; nothing once all is done. */}
        <MarkNextButton
          item={item}
          onMarkNext={(entry) => quick.mark(item, entry)}
          className="mt-1.5 h-9 min-h-0 w-full rounded-[12px] px-3.5 py-0 text-sm leading-none font-semibold whitespace-nowrap [&_svg]:size-4"
        />
      </>
    );
  };

  // The same title as a row for the list view: what happened last, what is
  // next, and the same button marking it.
  const continueRow = (item: MediaItem, fresh = false): ContinueRow => {
    const next = getContinueFrom(item);
    const started = isStarted(item);
    const title = item.groupId ? groups[item.groupId] : item.title;
    const newFilm = fresh && (item.newEntriesAt ?? 0) > (item.addedAt ?? 0);
    const last = getLastWatched(item);
    const active = started && !newFilm;
    const at = active
      ? item.progressAt
      : newFilm
        ? item.newEntriesAt
        : item.addedAt;
    return {
      key: item.id,
      posterUrl: item.posterUrl,
      title,
      type: typeLabel(item.type),
      activity: active
        ? last
          ? `${progressWords(item.type).last} ${short(item, last)}`
          : progressLabel(item).text
        : newFilm
          ? "Film added"
          : "Added",
      when: at ? timeAgo(at) : undefined,
      upNext: next && started ? short(item, next) : undefined,
      done: !next,
      href: viewToHash({ name: "media", id: item.id }),
      onOpen: () => open(item.id),
      action: next && (
        <MarkNextButton
          item={item}
          onMarkNext={(entry) => quick.mark(item, entry)}
          label={`Mark ${short(item, next)} of ${title} as ${progressWords(item.type).done}`}
          textClassName="max-[720px]:sr-only"
          // Above the row's own link, so it is a press of its own.
          className="relative size-12 min-h-0 shrink-0 gap-2 rounded-[14px] p-0 text-[14px] font-semibold whitespace-nowrap group-focus-within:bg-accent-hover group-hover:bg-accent-hover focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:h-10 min-[720px]:w-[170px] min-[720px]:rounded-[12px] [&_svg]:size-4"
        />
      ),
    };
  };

  return (
    <div className="flex flex-col gap-8">
      {heading}
      {/* Only what you have started. With nothing started yet, and nothing
          finished, there is nothing to say here: the new titles are below. */}
      {(unfinished.length > 0 || finished.length > 0) && (
        <section aria-labelledby="continue" className="flex flex-col gap-3">
          <div className="flex min-h-10 items-center justify-between gap-3">
            <div className="min-w-0">
              <h2
                id="continue"
                className="text-title font-bold tracking-[-0.015em] min-[720px]:text-[22px]"
              >
                Pick up where you left off
              </h2>
              {unfinished.length > 0 && (
                <p className="text-[13.5px] text-muted">
                  Next up in {unfinished.length}{" "}
                  {unfinished.length === 1 ? "title" : "titles"}
                </p>
              )}
            </div>
            {/* One choice for all three sections, so it is set here. */}
            {unfinished.length > 0 && <LayoutToggle name="home" />}
          </div>
          {unfinished.length && layout === "list" ? (
            <ContinueList
              label="Pick up where you left off"
              rows={unfinished.map((item) => continueRow(item))}
            />
          ) : unfinished.length ? (
            <ul className={TILES}>
              {unfinished.map((item) => (
                <li key={item.groupId ?? item.id} className="min-w-0">
                  {card(item, "lg")}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-secondary">You&apos;re all caught up.</p>
          )}
        </section>
      )}

      {newlyAdded.length > 0 && (
        <section aria-labelledby="added" className="flex flex-col gap-3">
          <h2 id="added" className="text-title font-semibold">
            Newly added
          </h2>
          {layout === "list" ? (
            <ContinueList
              label="Newly added"
              rows={newlyAdded.map((item) => continueRow(item, true))}
            />
          ) : (
            <ul className={TILES}>
              {newlyAdded.map((item) => (
                <li key={item.groupId ?? item.id} className="min-w-0">
                  {card(item, "lg", true)}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* Old titles never started are in none of the rows: say so, not nothing. */}
      {!unfinished.length && !newlyAdded.length && !finished.length && (
        <p className="text-secondary">
          Nothing started yet. Open a title in All Library to begin.
        </p>
      )}

      {finished.length > 0 && (
        <section aria-labelledby="finished" className="flex flex-col gap-3">
          <h2 id="finished" className="text-title font-semibold">
            Done and caught up
          </h2>
          {layout === "grid" ? (
            <ul className={TILES}>
              {finished.map((item) => (
                <li key={item.id} className="min-w-0">
                  {card(item, "lg")}
                </li>
              ))}
            </ul>
          ) : (
            <ul
              className={cn(
                CARD_COLUMNS,
                "gap-x-3 rounded-lg bg-surface p-2 shadow-sm",
              )}
            >
              {finished.map((item) => {
                const count = item.entries.length;
                return (
                  <li key={item.id}>
                    {/* The type stays here, to say which part is finished. */}
                    <TitleLink
                      posterId={item.id}
                      posterUrl={item.posterUrl}
                      status="done"
                      title={item.groupId ? groups[item.groupId] : item.title}
                      detail={`${typeOf(item)} · ${count} ${unitName(item.type, count)} ${progressWords(item.type).done}`}
                      onOpen={() => open(item.id)}
                    />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      )}

      <NoticeToast notice={quick.toast} onDismiss={quick.dismiss} />
    </div>
  );
}
