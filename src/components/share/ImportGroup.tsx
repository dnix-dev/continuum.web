"use client";

import { useState, type ReactNode } from "react";
import { importShared, previewImport } from "@/app/share/[token]/actions";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { STATUS_LABEL } from "@/lib/status";
import { viewToHash } from "@/lib/viewUrl";
import type {
  ImportPreview,
  KeptTitle,
} from "@/server/sharing/importGroup";

/** A group's name in the confirm: bold, in the accent colour. */
const Name = ({ children }: { children: ReactNode }) => (
  <span className="font-semibold text-accent-hover">{children}</span>
);

/** A kept title's progress: "3 of 12", a bar, and the percentage. */
function Progress({ watched, total }: KeptTitle) {
  const pct = Math.round((watched / total) * 100);
  return (
    <div className="flex h-4 items-center gap-2.5">
      <span className="text-[12px] font-semibold whitespace-nowrap text-primary">
        {watched} of {total}
      </span>
      <span
        role="progressbar"
        aria-label={`${watched} of ${total} watched`}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={watched}
        className="block h-[5px] w-24 shrink-0 overflow-hidden rounded-[3px] bg-border"
      >
        <span
          className="block h-full rounded-[3px] bg-accent"
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="text-[12px] font-semibold whitespace-nowrap text-primary">
        {pct}%
      </span>
    </div>
  );
}

/** What the confirm says about titles already in the library, as a list. */
function keptLine(titles: KeptTitle[], count: number): ReactNode {
  if (titles.length === 0) return "None of them are in your library yet.";
  const all = titles.length === count;
  const intro = all
    ? "All of them are already in your library. They keep their progress and notes:"
    : titles.length === 1
      ? "1 of them is already in your library. It keeps its progress and notes:"
      : `${titles.length} of them are already in your library. They keep their progress and notes:`;
  return (
    <>
      {intro}
      <ul className="mt-3 flex flex-col gap-4">
        {titles.map((title) => (
          <li key={`${title.name}-${title.type}`} className="flex items-center gap-3">
            {title.posterUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={title.posterUrl}
                alt=""
                loading="lazy"
                className="h-12 w-8 flex-none rounded-[6px] bg-hover object-cover"
              />
            ) : (
              <span
                className="h-12 w-8 flex-none rounded-[6px] bg-hover"
                aria-hidden
              />
            )}
            <div className="min-w-0">
              <p className="truncate text-[13px] leading-4 font-semibold text-primary">
                {title.name}
              </p>
              <p className="text-[12.5px] leading-4 text-secondary">
                {[
                  title.type,
                  title.year,
                  STATUS_LABEL[title.status],
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              {title.total > 0 && <Progress {...title} />}
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The confirm's words: a merge into a group they have, or a new group. */
function messageOf(preview: Extract<ImportPreview, { ok: true }>): ReactNode {
  const { name, count, keptTitles, mergeInto } = preview;
  const titles = `${count} ${count === 1 ? "title" : "titles"}`;
  if (mergeInto) {
    return (
      <>
        You already have a group called <Name>{mergeInto}</Name>. {titles} from{" "}
        <Name>{name}</Name> will join it. {keptLine(keptTitles, count)}
      </>
    );
  }
  return (
    <>
      {titles} from <Name>{name}</Name> will go into a new group in your
      library. {keptLine(keptTitles, count)}
    </>
  );
}

/** Why a group cannot be added, in words for the viewer. */
function refusal(reason: "gone" | "own" | "empty" | "failed") {
  switch (reason) {
    case "gone":
      return "This group is no longer shared.";
    case "own":
      return "This is your own group, so it is already in your library.";
    case "empty":
      return "There is nothing in this group to add.";
    default:
      return "Couldn't add the group. Try again.";
  }
}

/** Adds a shared group to the viewer's library, after they confirm. */
export function ImportGroup({ token }: { token: string }) {
  const [asking, setAsking] = useState(false);
  // Read from the server when the confirm opens; `null` while it is read.
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ask = async () => {
    setError(null);
    setPreview(null);
    setAsking(true);
    const answer = await previewImport(token).catch(() => null);
    if (!answer?.ok) {
      setAsking(false);
      setError(refusal(answer?.ok === false ? answer.reason : "failed"));
      return;
    }
    setPreview(answer);
  };

  const add = async () => {
    setBusy(true);
    setError(null);
    const result = await importShared(token);
    if (result.ok) {
      // A full load of the app, so the new group is in its data.
      window.location.assign(
        `/app${viewToHash({ name: "group", id: result.groupId })}`,
      );
      return;
    }
    setBusy(false);
    setAsking(false);
    setError(refusal(result.ok ? "failed" : result.reason));
  };

  return (
    <div className="flex flex-col gap-2">
      <div>
        <Button variant="primary" onClick={ask} disabled={busy || asking}>
          Add to my library
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      )}
      {asking && preview?.ok && (
        <ConfirmDialog
          title={
            preview.mergeInto
              ? "Join your group?"
              : "Add this group to your library?"
          }
          message={messageOf(preview)}
          confirmLabel={busy ? "Adding…" : "Add to library"}
          destructive={false}
          onConfirm={add}
          onCancel={() => setAsking(false)}
        />
      )}
      {asking && !preview && (
        <p className="text-[13px] text-secondary">Checking…</p>
      )}
    </div>
  );
}
