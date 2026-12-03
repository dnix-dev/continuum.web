"use client";

import { useState } from "react";
import { checkEpisodes } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
import { RefreshIcon } from "@/components/ui/icons";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { entryNoun } from "@/lib/customMedia";
import { formatDate } from "@/lib/entries";
import type {
  DeletedEpisode,
  EpisodeAnswer,
  NewEpisode,
} from "@/lib/episodeCheck";
import type { MediaItem } from "@/types/media";

const capital = (word: string) => `${word[0].toUpperCase()}${word.slice(1)}`;
const count = (n: number, noun: string) =>
  `${n} ${n === 1 ? noun : `${noun}s`}`;

const labelOf =
  (noun: string) =>
  ({ season, number, title }: NewEpisode) =>
    [
      season
        ? `S${season} · E${number}`
        : number && `${capital(noun)} ${number}`,
      title,
    ]
      .filter(Boolean)
      .join(" ");

/**
 * "Check for new episodes": asks the source for the show's episodes again,
 * rather than waiting for the next visit. Any it has are in the list at once;
 * this says which they are.
 */
export function EpisodeCheck({ item }: { item: MediaItem }) {
  const { reload, restoreDeleted } = useLibrary();
  // Episodes for shows, chapters for reading.
  const noun = entryNoun(item.type);
  const label = labelOf(noun);
  const { show } = useToast();
  // `undefined` before asking, `null` if the source couldn't be asked.
  const [answer, setAnswer] = useState<EpisodeAnswer | null>();
  const [checking, setChecking] = useState(false);

  const check = async () => {
    setChecking(true);
    const found = await checkEpisodes(item.id).catch(() => null);
    setAnswer(found);
    // The new episodes are on the server now; bring them into the list.
    if (found?.found && found.added.length) {
      await reload();
      show({
        variant: "success",
        title: `${count(found.added.length, noun)} added`,
        description: item.title,
      });
    }
    setChecking(false);
  };

  const [restoring, setRestoring] = useState(false);
  const restore = async (episodes: DeletedEpisode[]) => {
    setRestoring(true);
    await restoreDeleted(
      item.id,
      episodes.map((episode) => episode.id),
    );
    // Gone from the list of what could come back.
    setAnswer((now) =>
      now?.found
        ? {
            ...now,
            deleted: now.deleted.filter(
              (one) => !episodes.some((back) => back.id === one.id),
            ),
          }
        : now,
    );
    setRestoring(false);
    show({
      variant: "success",
      title:
        episodes.length === 1
          ? `${capital(noun)} restored`
          : `${episodes.length} ${noun}s restored`,
      description: item.title,
    });
  };

  return (
    <section
      aria-label={`${capital(noun)} check`}
      className="flex flex-col items-start gap-3"
    >
      <Button variant="soft" disabled={checking} onClick={() => void check()}>
        <RefreshIcon />
        {checking ? "Checking…" : `Check for new ${noun}s`}
      </Button>
      <div role="status" className="flex w-full flex-col gap-2">
        {answer === null && (
          <p className="text-secondary">
            Couldn&apos;t reach the source. Check your connection and try again.
          </p>
        )}
        {answer?.found === false && (
          <p className="text-secondary">
            This title has no source to compare with.
          </p>
        )}
        {answer?.found && !answer.added.length && !answer.deleted.length && (
          <p className="text-secondary">
            Up to date. The source has no {noun}s yours lacks.
          </p>
        )}
        {answer?.found && answer.added.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="font-semibold text-primary">
              {count(answer.added.length, `new ${noun}`)} added to the list
            </p>
            <ul
              aria-label={`New ${noun}s`}
              className="flex flex-col gap-1.5 rounded-[16px] border border-border bg-surface p-3 shadow-sm"
            >
              {answer.added.slice(0, 8).map((episode) => (
                <li
                  key={`${episode.season}-${episode.number}-${episode.title}`}
                  className="flex items-baseline justify-between gap-3 text-[14.5px]"
                >
                  <span className="min-w-0 truncate font-semibold text-primary">
                    {label(episode)}
                  </span>
                  {episode.date && (
                    <span className="shrink-0 text-[12.5px] text-secondary">
                      {formatDate(episode.date)}
                    </span>
                  )}
                </li>
              ))}
              {answer.added.length > 8 && (
                <li className="text-[12.5px] text-secondary">
                  and {answer.added.length - 8} more
                </li>
              )}
            </ul>
          </div>
        )}
        {answer?.found && answer.deleted.length > 0 && (
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-semibold text-primary">
                {count(answer.deleted.length, `deleted ${noun}`)}{" "}
                {answer.deleted.length === 1 ? "is" : "are"} still listed by the
                source
              </p>
              {answer.deleted.length > 1 && (
                <Button
                  disabled={restoring}
                  onClick={() => void restore(answer.deleted)}
                >
                  Restore all {answer.deleted.length}
                </Button>
              )}
            </div>
            <ul
              aria-label={`Deleted ${noun}s`}
              className="flex flex-col gap-1 rounded-[16px] border border-border bg-surface p-2 shadow-sm"
            >
              {answer.deleted.map((episode) => (
                <li
                  key={episode.id}
                  className="flex items-center justify-between gap-3 rounded-[12px] px-2 py-1"
                >
                  <span className="min-w-0 text-[14.5px]">
                    <span className="block truncate font-semibold text-primary">
                      {label(episode)}
                    </span>
                    {episode.date && (
                      <span className="block text-[12.5px] text-secondary">
                        {formatDate(episode.date)}
                      </span>
                    )}
                  </span>
                  <Button
                    variant="soft"
                    disabled={restoring}
                    aria-label={`Restore ${label(episode)}`}
                    onClick={() => void restore([episode])}
                    className="min-h-10 rounded-[12px] px-3.5 text-sm font-semibold"
                  >
                    Restore
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
