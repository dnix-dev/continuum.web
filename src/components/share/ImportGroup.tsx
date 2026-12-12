"use client";

import { useRef, useState } from "react";
import { importShared, previewImport } from "@/app/share/[token]/actions";
import { ImportConfirm } from "@/components/share/ImportConfirm";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";
import { leaveImportNotice } from "@/lib/importNotice";
import { viewToHash } from "@/lib/viewUrl";
import type { ImportPreview } from "@/server/sharing/importGroup";

/** Why a group cannot be added, in words for the viewer. */
function refusal(reason: "gone" | "own" | "empty" | "added" | "failed") {
  switch (reason) {
    case "gone":
      return "This group is no longer shared.";
    case "own":
      return "This is your own group, so it is already in your library.";
    case "added":
      return "You have already added this group.";
    case "empty":
      return "There is nothing in this group to add.";
    default:
      return "Couldn't add the group. Try again.";
  }
}

/**
 * Adds a shared group to the viewer's library. They confirm first only when it
 * touches something they have: a title, or a group of the same name.
 */
export function ImportGroup({
  token,
  group,
  sharer,
  addedGroupId,
}: {
  token: string;
  group: string;
  sharer: string;
  /** Their group, when it is in their library already: the button opens it. */
  addedGroupId?: string;
}) {
  const [asking, setAsking] = useState(false);
  // Read from the server when the confirm opens; `null` while it is read.
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [added, setAdded] = useState(Boolean(addedGroupId));
  const [error, setError] = useState<string | null>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const confirming = asking && Boolean(preview?.ok);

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
    // Always confirmed: whether to follow the creator is the viewer's to say.
    setPreview(answer);
  };

  const add = async (follow: boolean) => {
    setBusy(true);
    setError(null);
    const result = await importShared(token, { follow }).catch(
      () => ({ ok: false, reason: "failed" }) as const,
    );
    if (result.ok) {
      setAdded(true);
      leaveImportNotice({ group, sharer });
      setAsking(false);
      // A full load of the app, so the new group is in its data.
      window.location.assign(
        `/app${viewToHash({ name: "group", id: result.groupId })}`,
      );
      return;
    }
    // A confirm that is open stays, and says what went wrong.
    setBusy(false);
    if (!confirming) setAsking(false);
    setError(refusal(result.reason));
  };

  const working = !added && (busy || (asking && !preview));
  return (
    <>
      {/* In the card beside the group's name; on a phone, a bar at the foot. */}
      <div
        data-bottom-bar
        className="flex flex-col gap-2 max-[720px]:fixed max-[720px]:inset-x-0 max-[720px]:bottom-0 max-[720px]:z-30 max-[720px]:border-t max-[720px]:border-border max-[720px]:bg-glass max-[720px]:px-3.5 max-[720px]:pt-3 max-[720px]:pb-[calc(0.75rem+env(safe-area-inset-bottom))] max-[720px]:backdrop-blur-sm min-[720px]:mt-auto min-[720px]:items-start min-[720px]:pt-3.5"
      >
        {error && !confirming && (
          <p role="alert" className="text-[13px] text-danger">
            {error}
          </p>
        )}
        <div className="flex w-full gap-2">
          <button
            ref={trigger}
            data-tour="share-import"
            type="button"
            onClick={
              addedGroupId
                ? // A full load, as after adding.
                  () =>
                    window.location.assign(
                      `/app${viewToHash({ name: "group", id: addedGroupId })}`,
                    )
                : ask
            }
            // Not while the confirm is open: focus has to come back here.
            disabled={(added && !addedGroupId) || busy || (asking && !preview)}
            aria-busy={working}
            className={cn(
              "flex h-[50px] flex-1 items-center justify-center gap-[9px] rounded-[14px] px-[22px] text-[15px] font-semibold outline-none focus-visible:shadow-[0_0_0_3px_var(--ring)] max-[1024px]:!h-10 max-[1024px]:rounded-[12px] max-[1024px]:text-[13.5px] min-[720px]:h-12 min-[720px]:flex-none [&_svg]:size-[18px] max-[1024px]:[&_svg]:size-4",
              added
                ? // Hover only where it opens the group.
                  "bg-(--cover-wash) text-accent-hover shadow-[inset_0_0_0_1px_var(--accent-line)] transition-[background-color,translate] duration-(--dur-fast) ease-(--ease) enabled:cursor-pointer enabled:hover:-translate-y-px enabled:hover:bg-[color-mix(in_srgb,var(--accent)_16%,transparent)] motion-reduce:transition-none motion-reduce:enabled:hover:translate-y-0"
                : "bg-accent text-on-accent shadow-(--shadow-cta) hover:bg-[color-mix(in_srgb,var(--accent)_92%,black)]",
            )}
          >
            {working ? (
              <span
                aria-hidden="true"
                className="size-[18px] animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
              />
            ) : added ? (
              <CheckIcon />
            ) : (
              <PlusIcon />
            )}
            {added ? "Added to your library" : "Import group to library"}
          </button>
        </div>
        <span role="status" className="sr-only">
          {added ? "Added to your library" : ""}
        </span>
      </div>
      {confirming && preview?.ok && (
        <ImportConfirm
          preview={preview}
          sharer={sharer}
          busy={busy}
          error={error}
          onConfirm={add}
          onCancel={() => {
            setError(null);
            setAsking(false);
          }}
          returnFocus={trigger}
        />
      )}
    </>
  );
}
