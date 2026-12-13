"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Button } from "@/components/ui/Button";
import { UploadIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useLibrary } from "@/context/LibraryProvider";
import {
  MAX_PACKED,
  type RestoreAnswer,
  type RestorePreview,
  type RestoreResult,
} from "@/lib/backup";
import { cn } from "@/lib/cn";
import { PANEL_ACTION } from "./card";

const PROBLEMS = {
  invalid: "That isn’t a Continuum backup file.",
  "too-big": "That file is too large to restore.",
  limited: "Too many tries. Wait a minute and try again.",
  failed: "That didn’t work. Try again.",
  "no-copy": "There's no backup in your Google Drive yet.",
  reconnect: "Connect Google Drive again to restore from it.",
};

const count = (n: number, word: string) =>
  `${n} ${n === 1 ? word : `${word}s`}`;

/**
 * Sends the file packed, which keeps a large library small enough to send. For
 * Drive nothing is sent: the server reads the copy in the person's folder.
 */
async function send(file: Blob | "drive", mode: "preview" | "restore") {
  const response =
    file === "drive"
      ? await fetch(`/api/backup/drive?mode=${mode}`, { method: "POST" })
      : await fetch(`/api/backup?mode=${mode}`, {
          method: "POST",
          headers: { "content-type": "application/gzip" },
          body: file,
        });
  return (await response.json()) as RestoreAnswer;
}

const pack = (file: File) =>
  new Response(file.stream().pipeThrough(new CompressionStream("gzip"))).blob();

function done({ added, updated, failed }: RestoreResult) {
  const parts = [
    added && `${count(added, "title")} added`,
    updated && `${count(updated, "title")} updated`,
  ].filter(Boolean);
  const said = parts.length
    ? `Restored: ${parts.join(", ")}.`
    : failed.length
      ? "Nothing was restored."
      : "Your library already had everything in that file.";
  if (!failed.length) return said;
  const names = failed.slice(0, 5).join(", ");
  const more = failed.length > 5 ? ` and ${failed.length - 5} more` : "";
  return `${said} Couldn’t fetch ${names}${more}. Restore the file again to retry.`;
}

/**
 * Picks a backup file (or reads the one in Google Drive), says what it would
 * add, and adds it once confirmed.
 */
export function RestoreBackup({
  source = "file",
}: {
  source?: "file" | "drive";
}) {
  const { reload } = useLibrary();
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<Blob | "drive">();
  const [preview, setPreview] = useState<RestorePreview>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string>();
  const [problem, setProblem] = useState<string>();

  const pick = async (event: ChangeEvent<HTMLInputElement>) => {
    const chosen = event.target.files?.[0];
    // So that choosing the same file again is noticed.
    event.target.value = "";
    if (!chosen) return;
    setMessage(undefined);
    setProblem(undefined);
    setBusy(true);
    try {
      const packed = await pack(chosen);
      if (packed.size > MAX_PACKED) {
        setProblem(PROBLEMS["too-big"]);
      } else {
        const answer = await send(packed, "preview");
        if (answer.ok) {
          setFile(packed);
          setPreview(answer.preview);
        } else setProblem(PROBLEMS[answer.reason]);
      }
    } catch {
      setProblem(PROBLEMS.failed);
    }
    setBusy(false);
  };

  const fromDrive = async () => {
    setMessage(undefined);
    setProblem(undefined);
    setBusy(true);
    try {
      const answer = await send("drive", "preview");
      if (answer.ok) {
        setFile("drive");
        setPreview(answer.preview);
      } else setProblem(PROBLEMS[answer.reason]);
    } catch {
      setProblem(PROBLEMS.failed);
    }
    setBusy(false);
  };

  // Nothing the file could add: say so, and offer nothing to press but Close.
  const same =
    preview && !preview.newTitles && !preview.updates && !preview.newGroups;

  const restore = async () => {
    if (!file) return;
    setBusy(true);
    try {
      const answer = await send(file, "restore");
      if (answer.ok && answer.result) setMessage(done(answer.result));
      else if (!answer.ok) setProblem(PROBLEMS[answer.reason]);
    } catch {
      setProblem(PROBLEMS.failed);
    }
    await reload();
    setPreview(undefined);
    setBusy(false);
  };

  return (
    <>
      <button
        type="button"
        disabled={busy}
        onClick={() =>
          source === "drive" ? void fromDrive() : input.current?.click()
        }
        className={cn(
          PANEL_ACTION,
          "bg-hover text-primary hover:bg-selected disabled:opacity-50",
        )}
      >
        <UploadIcon />
        {busy && !preview
          ? "Reading…"
          : source === "drive"
            ? "Restore from Google Drive"
            : "Restore from file"}
      </button>
      {source === "file" && (
        <input
          ref={input}
          type="file"
          accept=".json,application/json"
          onChange={pick}
          className="hidden"
        />
      )}
      {message && (
        <p role="status" className="w-full text-[0.84375rem] text-primary">
          {message}
        </p>
      )}
      {problem && (
        <p role="alert" className="w-full text-[0.84375rem] text-danger">
          {problem}
        </p>
      )}
      {preview && (
        <Modal
          size="sm"
          title={same ? "Nothing to restore" : "Restore this backup?"}
          onClose={() => setPreview(undefined)}
          dismissible={!busy}
          footer={
            same ? (
              <Button
                className={MODAL_BUTTON}
                onClick={() => setPreview(undefined)}
              >
                Close
              </Button>
            ) : (
              <>
                <Button
                  variant="soft"
                  className={MODAL_BUTTON}
                  disabled={busy}
                  onClick={() => setPreview(undefined)}
                >
                  Cancel
                </Button>
                <Button
                  className={MODAL_BUTTON}
                  disabled={busy}
                  onClick={restore}
                >
                  {busy ? "Restoring…" : "Restore"}
                </Button>
              </>
            )
          }
        >
          {same ? (
            <p>Your library already has everything in this file.</p>
          ) : (
            <>
              <ul className="flex flex-col gap-1 text-primary">
                <li>{count(preview.newTitles, "new title")}</li>
                <li>
                  {count(preview.existingTitles, "title")} already in your
                  library, {preview.updates} to update
                </li>
                {preview.newGroups > 0 && (
                  <li>{count(preview.newGroups, "new group")}</li>
                )}
                <li>{preview.watched} ticked in the file</li>
              </ul>
              <p className="mt-3">
                Restoring only adds. Nothing is deleted or unticked.
              </p>
              {busy && (
                <p role="status" className="mt-2">
                  This can take a few minutes. Keep this page open.
                </p>
              )}
            </>
          )}
        </Modal>
      )}
    </>
  );
}
