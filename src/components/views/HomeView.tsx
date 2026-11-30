"use client";

import { useQuickMark } from "@/components/group/useQuickMark";
import { ContinueItem } from "@/components/home/ContinueItem";
import { TitleLink } from "@/components/home/TitleLink";
import { Button } from "@/components/ui/Button";
import { NoticeBar } from "@/components/ui/NoticeBar";
import { useLibrary } from "@/context/LibraryProvider";
import { useView } from "@/context/ViewProvider";
import { cn } from "@/lib/cn";
import { progressWords, unitName } from "@/lib/entries";
import { finishedTitles, unfinishedTitles } from "@/lib/home";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem } from "@/types/media";
import { EmptyView } from "./EmptyView";

// As many columns as fit. Empty ones are kept, so a lone card isn't stretched.
const COLUMNS =
  "grid grid-cols-[repeat(auto-fill,minmax(min(100%,26rem),1fr))]";

/** The dashboard: where you left off, and what you've finished. */
export function HomeView() {
  const { library, groups } = useLibrary();
  const { showView } = useView();
  const quick = useQuickMark();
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
  const finished = finishedTitles(library);
  const open = (id: string) => showView({ name: "media", id });
  const typeOf = (item: MediaItem) =>
    [typeLabel(item.type), item.tag].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col gap-8">
      {heading}
      <section aria-labelledby="continue" className="flex flex-col gap-3">
        <h2 id="continue" className="text-title font-semibold">
          Continue
        </h2>
        {unfinished.length ? (
          <ul className={cn(COLUMNS, "gap-3")}>
            {unfinished.map((item) => {
              const { groupId } = item;
              return (
                <li key={groupId ?? item.id} className="@container">
                  {/* A group goes by its name, labelled with the part in progress. */}
                  <ContinueItem
                    item={item}
                    posterId={groupId ?? item.id}
                    title={groupId ? groups[groupId] : item.title}
                    detail={
                      // The title is named too when it differs from the group.
                      groupId && item.title !== groups[groupId]
                        ? `${typeOf(item)} · ${item.title}`
                        : typeOf(item)
                    }
                    onOpen={() =>
                      groupId
                        ? showView({ name: "group", id: groupId })
                        : open(item.id)
                    }
                    onMarkNext={(entry) => quick.mark(item, entry)}
                  />
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-secondary">You&apos;re all caught up.</p>
        )}
      </section>

      {finished.length > 0 && (
        <section aria-labelledby="finished" className="flex flex-col gap-3">
          <h2 id="finished" className="text-title font-semibold">
            Done and caught up
          </h2>
          <ul
            className={cn(
              COLUMNS,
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
        </section>
      )}

      <NoticeBar
        message={quick.notice?.message}
        onDismiss={quick.dismiss}
        action={
          <Button variant="secondary" onClick={quick.undo}>
            Undo
          </Button>
        }
      />
    </div>
  );
}
