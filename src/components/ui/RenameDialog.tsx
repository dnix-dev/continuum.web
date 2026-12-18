"use client";

import { Dialog } from "@base-ui/react/dialog";
import { useId, useRef, useState } from "react";
import { useKeyboardInset } from "@/components/media/useKeyboardInset";
import { GroupsMiniCover } from "@/components/media/GroupsMiniCover";
import { Poster } from "@/components/media/Poster";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { CountRing } from "@/components/ui/CountRing";
import { CheckIcon, CloseIcon, InfoIcon } from "@/components/ui/icons";
import { Modal } from "@/components/ui/modal/Modal";
import { initials } from "@/lib/initials";
import { typeLabel } from "@/lib/mediaTypes";
import type { MediaItem, MediaType } from "@/types/media";

/** The most a name can hold, and where the counter turns amber. */
const LIMITS = {
  // A title's or a group's name.
  other: { max: 120, near: 100 },
  // A display name shows in small places.
  account: { max: 40, near: 34 },
};

/** What is being renamed: its kind, and what to draw its cover from. */
export type RenameSubject =
  | { kind: "group"; items: MediaItem[] }
  /** The signed-in person's own display name, with their picture. */
  | { kind: "account"; image?: string }
  | {
      kind: MediaType;
      id: string;
      coverSrc?: string;
      /** The name its source gave it, when that is known. */
      originalName?: string;
    };

/** "Rename movie" and "Movie title". A series is not a "TV series" here. */
function words(kind: RenameSubject["kind"]) {
  if (kind === "account") {
    return { title: "Edit name", field: "Display name" };
  }
  if (kind === "group" || kind === "collection") {
    return {
      title: `Rename ${kind}`,
      field: `${kind === "group" ? "Group" : "Collection"} name`,
    };
  }
  const label = kind === "series" ? "Series" : typeLabel(kind);
  return { title: `Rename ${label.toLowerCase()}`, field: `${label} title` };
}

/**
 * The one dialog for renaming anything: a panel on a desktop, a sheet above the
 * keyboard on a phone. Enter saves; closing with a change asks first.
 */
export function RenameDialog({
  subject,
  currentName,
  onSubmit,
  onClose,
}: {
  subject: RenameSubject;
  currentName: string;
  /** Saves the new name. Returns a message when the name can't be used. */
  onSubmit: (next: string) => string | undefined | Promise<string | undefined>;
  onClose: () => void;
}) {
  const { max: MAX, near: NEAR } =
    LIMITS[subject.kind === "account" ? "account" : "other"];
  const [draft, setDraft] = useState(currentName);
  const [error, setError] = useState<string>();
  const [saving, setSaving] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const keyboard = useKeyboardInset();
  const formId = useId();
  const fieldId = useId();
  const noteId = useId();
  const countId = useId();

  const next = draft.trim();
  const changed = next !== currentName;
  const invalid = next === "";
  // A name saved before a limit was lowered can be longer; it must be cut.
  const tooLong = next.length > MAX;
  const ready = !invalid && !tooLong && changed && !saving;
  const { title, field: label } = words(subject.kind);
  const original = "originalName" in subject ? subject.originalName : undefined;

  const save = async () => {
    if (!ready) return;
    setSaving(true);
    try {
      const message = await onSubmit(next);
      if (message) setError(message);
      else return onClose();
    } catch {
      setError("That didn’t save. Try again.");
    }
    setSaving(false);
  };

  return (
    <Modal
      bare
      size="form"
      title={title}
      onClose={onClose}
      initialFocus={field}
      guardEdits={changed}
      dismissible={!saving}
      lift={keyboard}
      bodyClassName="px-4 pt-2.5 pb-[calc(1.125rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-[22px] sm:pb-5"
    >
      <form
        id={formId}
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
        className="flex flex-col gap-4"
      >
        <div className="flex items-center gap-3.5">
          {subject.kind === "group" ? (
            <GroupsMiniCover
              items={subject.items}
              className="size-12 rounded-[14px] bg-(--soft) shadow-[inset_0_0_0_1px_var(--bord)]"
              posterClassName="left-[13px]"
            />
          ) : subject.kind === "account" ? (
            subject.image ? (
              <Avatar
                name={currentName}
                image={subject.image}
                className="size-12 rounded-[14px]"
              />
            ) : (
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-[14px] bg-accent-soft text-base font-bold text-accent-hover"
              >
                {initials(currentName)}
              </span>
            )
          ) : (
            <Poster
              id={subject.id}
              title={currentName}
              src={subject.coverSrc}
              eager
              className="aspect-auto h-[58px] w-10 rounded-[8px] shadow-(--shadow-poster-row)"
            />
          )}
          <div className="min-w-0 flex-1">
            {/* The dialog is already named by this for screen readers. */}
            <p
              aria-hidden="true"
              className="text-[18px] leading-snug font-bold tracking-[-0.01em] text-primary"
            >
              {title}
            </p>
            <p className="truncate text-[13px] text-secondary">
              Currently{" "}
              <b className="font-semibold text-primary">{currentName}</b>
            </p>
          </div>
          <Dialog.Close
            aria-label="Close"
            className="flex size-9 shrink-0 items-center justify-center self-start rounded-[12px] bg-hover text-secondary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] [&_svg]:size-4"
          >
            <CloseIcon />
          </Dialog.Close>
        </div>

        <div className="flex flex-col gap-[7px]">
          <label
            htmlFor={fieldId}
            className="text-[12.5px] font-semibold text-primary"
          >
            {label}
          </label>
          <input
            ref={field}
            id={fieldId}
            type="text"
            autoComplete="off"
            enterKeyHint="done"
            maxLength={MAX}
            value={draft}
            aria-invalid={invalid || tooLong || error ? true : undefined}
            aria-describedby={`${noteId} ${countId}`}
            onFocus={(event) => event.currentTarget.select()}
            onChange={(event) => {
              setDraft(event.target.value);
              setError(undefined);
            }}
            className="h-[52px] w-full min-w-0 truncate rounded-[12px] bg-surface px-3.5 text-[16px] font-medium text-primary shadow-[inset_0_0_0_1px_var(--field-border)] outline-none focus:shadow-[inset_0_0_0_1px_var(--accent),0_0_0_3px_var(--ring)] aria-invalid:shadow-[inset_0_0_0_1px_var(--danger),0_0_0_3px_color-mix(in_srgb,var(--danger)_14%,transparent)] sm:h-12 sm:text-[15.5px]"
          />
          <div className="flex min-h-5 items-center justify-between gap-3">
            <div id={noteId} className="min-w-0 text-[12.5px]">
              {invalid || tooLong || error ? (
                <p role="alert" className="font-semibold text-danger">
                  {error ??
                    (tooLong
                      ? `Use ${MAX} characters or fewer.`
                      : "Enter a name.")}
                </p>
              ) : original && original !== draft ? (
                <p className="text-secondary">
                  Original title: {original} ·{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setDraft(original);
                      setError(undefined);
                      field.current?.focus();
                    }}
                    className="rounded-sm font-semibold text-(--accent-strong) outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)]"
                  >
                    Reset
                  </button>
                </p>
              ) : (
                <p className="flex items-center gap-1.5 text-secondary [&_svg]:size-3.5 [&_svg]:shrink-0 [&_svg]:text-accent">
                  <InfoIcon />
                  {subject.kind === "group"
                    ? "Shown to you and to people you share it with."
                    : subject.kind === "account"
                      ? "Shown on your account and to people you share a group with."
                      : "Shown everywhere this appears."}
                </p>
              )}
            </div>
            <CountRing
              id={countId}
              length={draft.length}
              max={MAX}
              near={NEAR}
              size={16}
              stroke={2.2}
            />
          </div>
          {/* Said as the limit comes near and is reached, not on every key. */}
          <span aria-live="polite" className="sr-only">
            {draft.length === NEAR
              ? `${MAX - NEAR} characters left`
              : draft.length === MAX
                ? "Character limit reached"
                : ""}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <p className="mr-auto text-[12px] text-muted max-sm:hidden">
            Enter to save · Esc to cancel
          </p>
          <Button
            variant="soft"
            onClick={onClose}
            disabled={saving}
            className="h-10 min-h-0 rounded-[12px] px-[18px] text-[14px] font-semibold max-sm:h-12 max-sm:flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            aria-disabled={!ready || undefined}
            className="h-10 min-h-0 rounded-[12px] px-[18px] text-[14px] font-semibold shadow-[0_6px_16px_-4px_var(--glow)] aria-disabled:cursor-default aria-disabled:bg-selected aria-disabled:text-muted aria-disabled:shadow-none aria-disabled:hover:bg-selected max-sm:h-12 max-sm:flex-1 [&_svg]:size-4"
          >
            {saving ? (
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              />
            ) : (
              <CheckIcon />
            )}
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}
