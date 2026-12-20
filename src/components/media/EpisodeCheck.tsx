"use client";

import { useCoolOff } from "@/lib/useCoolOff";
import { BoldNames } from "@/components/ui/BoldNames";
import { useState } from "react";
import { checkEpisodes } from "@/app/app/actions";
import { Button } from "@/components/ui/Button";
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
import { CheckUpdatesButton } from "./CheckUpdatesButton";
import { useLastChecked } from "./useLastChecked";
import { Marquee } from "@/components/ui/Marquee";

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

/** Where "n new" in the header scrolls to. */
export const CHECK_RESULTS_ID = "check-results";

/** Whether a source can be asked about this title's episodes or chapters. */
export function canCheckEpisodes(item: MediaItem) {
  return (
    ((item.type === "series" || item.type === "anime") &&
      Boolean(
        item.sourceId?.startsWith("tmdb:") ||
        item.sourceId?.startsWith("tvmaze:"),
      )) ||
    (["manga", "manhwa", "manhua", "novel"].includes(item.type) &&
      Boolean(item.sourceId?.startsWith("mangaupdates:")))
  );
}

/**
 * "Check for new episodes": asks the source for the show's episodes again,
 * rather than waiting for the next visit. Any it has are in the list at once;
 * the button sits in the title's header and the answer below it.
 */
export function useEpisodeCheck(item: MediaItem) {
  const { reload, restoreDeleted } = useLibrary();
  // Episodes for shows, chapters for reading.
  const noun = entryNoun(item.type);
  const { show } = useToast();
  // `undefined` before asking, `null` if the source couldn't be asked.
  const [answer, setAnswer] = useState<EpisodeAnswer | null>();
  const [checking, setChecking] = useState(false);
  const coolOff = useCoolOff();
  const [lastChecked, markChecked] = useLastChecked(item.id);
  // What a check added is pointed to until it has been looked at.
  const [seen, setSeen] = useState(false);

  const check = async () => {
    setChecking(true);
    setSeen(false);
    const found = await checkEpisodes(item.id).catch(() => null);
    if (found && !found.found && found.limited) {
      show({
        variant: "info",
        title: "Slow down a little",
        description: found.limited.wait
          ? `Please wait ${found.limited.wait} ${found.limited.wait === 1 ? "second" : "seconds"} and try again.`
          : "Please wait a minute and try again.",
      });
      // Nothing was asked, so the last answer stands; the button rests.
      coolOff.start(found.limited.wait ?? 60);
      setChecking(false);
      return;
    }
    setAnswer(found);
    if (found?.found) markChecked();
    if (found?.found && found.capped) {
      // Not "up to date": the section below says what is hidden.
      await reload();
    } else if (found?.found && found.cached) {
      // Not asked again: the source answered a moment ago. What it found then
      // is already stored, so reloading brings in anything new.
      await reload();
      show({
        variant: "success",
        title: "Checked a moment ago",
        description: `Your list matches what the source said a few minutes ago.`,
      });
    } else if (found?.found && found.added.length) {
      // The new episodes are on the server now; bring them into the list.
      await reload();
      show({
        variant: "success",
        title: `${count(found.added.length, noun)} added`,
        description: <BoldNames names={[item.title]} />,
      });
    } else if (found?.found && !found.deleted.length) {
      show({
        variant: "success",
        title: "Up to date",
        description: `Your list has no ${noun}s missing from the source.`,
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
      description: <BoldNames names={[item.title]} />,
    });
  };

  const added = answer?.found ? answer.added.length : 0;
  const fresh =
    added > 0 && !seen
      ? {
          count: added,
          noun: `${noun}s`,
          onOpen: () => {
            setSeen(true);
            document
              .getElementById(CHECK_RESULTS_ID)
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
          },
        }
      : undefined;

  return {
    noun,
    answer,
    checking,
    waitLeft: coolOff.left,
    check,
    restoring,
    restore,
    lastChecked,
    fresh,
  };
}

export type EpisodeCheckState = ReturnType<typeof useEpisodeCheck>;

/** The icon button for the title's header; its words are the tooltip. */
export function EpisodeCheckButton({
  state: { checking, waitLeft, check, lastChecked, fresh },
}: {
  state: EpisodeCheckState;
}) {
  return (
    <CheckUpdatesButton
      checking={checking}
      waitLeft={waitLeft}
      onCheck={() => void check()}
      lastChecked={lastChecked}
      fresh={fresh}
    />
  );
}

/** What the check found, under the Continue row. */
export function EpisodeCheckResults({
  state: { noun, answer, restoring, restore },
}: {
  state: EpisodeCheckState;
}) {
  const label = labelOf(noun);
  // Nothing to show when the list matches the source, or no check has run.
  const shown =
    answer === null ||
    answer?.found === false ||
    (answer?.found && (answer.added.length > 0 || answer.deleted.length > 0));
  if (answer === undefined || !shown) return null;

  return (
    <section
      id={CHECK_RESULTS_ID}
      aria-label={`${capital(noun)} check`}
      className="scroll-mt-4 py-6"
    >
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
                  <span className="min-w-0 font-semibold text-primary">
                    <Marquee>{label(episode)}</Marquee>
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
                  Restore all{" "}
                  <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-surface px-2 text-xs font-bold text-primary">
                    {answer.deleted.length}
                  </span>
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
                    <span className="block min-w-0 font-semibold text-primary">
                      <Marquee>{label(episode)}</Marquee>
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
