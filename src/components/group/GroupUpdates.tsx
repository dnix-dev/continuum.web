"use client";

import { useRef, useState } from "react";
import { addNewTitles, checkNewTitles } from "@/app/app/actions";
import { SharerLine } from "@/components/share/SharerLine";
import { BoldNames } from "@/components/ui/BoldNames";
import { Button } from "@/components/ui/Button";
import { RefreshIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { useToast } from "@/components/ui/toast/ToastProvider";
import { useLibrary } from "@/context/LibraryProvider";
import type { SourceUpdates } from "@/lib/sourceUpdates";
import { cn } from "@/lib/cn";

type Found = SourceUpdates | { ok: false; reason: "failed" };

/** "You have 5 titles the creator doesn’t: A, B, C and 2 more." */
function onlyYours(names: string[]) {
  if (names.length === 0) return undefined;
  const shown = names.slice(0, 3);
  const rest = names.length - shown.length;
  return (
    <>
      You have {names.length} {names.length === 1 ? "title" : "titles"} the
      creator doesn’t:{" "}
      <BoldNames names={rest > 0 ? [...shown, `${rest} more`] : shown} />.
    </>
  );
}

/**
 * On a group imported from someone's shared one: looks for titles they added
 * since, and adds them once confirmed. Gone when they stop sharing.
 */
export function GroupUpdates({
  groupId,
  onUnlink,
}: {
  groupId: string;
  /** Asks before cutting the link to the creator. */
  onUnlink: () => void;
}) {
  const { updatable, reload } = useLibrary();
  const { show, dismiss } = useToast();
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<Found>();
  const [adding, setAdding] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  if (!updatable.has(groupId)) return null;

  // Only new titles need an answer, so only they open the panel; the rest is
  // said in a toast.
  const check = async () => {
    setFound(undefined);
    const id = show({ variant: "loading", title: "Checking for new titles…" });
    let result: Found;
    try {
      result = await checkNewTitles(groupId);
    } catch {
      result = { ok: false, reason: "failed" };
    }
    setFound(result);
    if (!result.ok) {
      if (result.reason === "gone") {
        show({
          id,
          variant: "info",
          title: "The creator has stopped sharing this group",
        });
        // The button goes with it.
        reload();
      } else {
        show({
          id,
          variant: "error",
          title: "That didn’t work",
          description: "Please try again.",
        });
      }
      return;
    }
    if (result.titles.length === 0) {
      show({
        id,
        variant: "success",
        title: "You’re up to date",
        description:
          onlyYours(result.extra) ??
          "The group’s creator hasn’t added any new titles.",
      });
      return;
    }
    dismiss(id);
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    // The owner stopped sharing since the page loaded: the button goes.
    if (found && !found.ok && found.reason === "gone") reload();
  };

  const add = async () => {
    setAdding(true);
    const result = await addNewTitles(groupId).catch(() => ({ ok: false }));
    await reload();
    setAdding(false);
    if (result.ok) setOpen(false);
    else setFound({ ok: false, reason: "failed" });
  };

  const titles = found?.ok ? found.titles : [];
  const count = `${titles.length} ${titles.length === 1 ? "title" : "titles"}`;

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={check}
        aria-label="Check updates"
        title="Check updates"
        aria-haspopup="dialog"
        className={cn(
          "relative flex size-8 shrink-0 items-center justify-center rounded-[12px] bg-hover text-primary outline-none hover:bg-selected focus-visible:shadow-[0_0_0_3px_var(--ring)] min-[720px]:size-9 min-[1025px]:size-10 [&_svg]:size-4 min-[720px]:[&_svg]:size-[18px] min-[1025px]:[&_svg]:size-5",
        )}
      >
        <RefreshIcon />
      </button>
      {open && (
        <Modal
          size="sm"
          title="New titles"
          onClose={close}
          dismissible={!adding}
          finalFocus={button}
          footerStart={
            found?.ok && (
              <Button
                variant="soft"
                className={MODAL_BUTTON}
                disabled={adding}
                onClick={() => {
                  setOpen(false);
                  onUnlink();
                }}
              >
                Unlink from creator
              </Button>
            )
          }
          footer={
            titles.length > 0 && (
              <Button className={MODAL_BUTTON} onClick={add} disabled={adding}>
                {adding ? "Adding…" : `Add ${count}`}
              </Button>
            )
          }
        >
          {found?.ok && (
            <div className="mb-2.5">
              <SharerLine label="Created by" sharer={found.creator} />
            </div>
          )}
          <p role="status">
            {!found
              ? "Checking…"
              : !found.ok
                ? found.reason === "gone"
                  ? "The creator has stopped sharing this group."
                  : "That didn’t work. Please try again."
                : titles.length === 0
                  ? "You’re up to date. The group’s creator hasn’t added any new titles."
                  : `The group’s creator has ${count} you don’t have in this group.`}
          </p>
          {found?.ok && found.extra.length > 0 && (
            <p className="mt-2 rounded-[12px] bg-hover px-3 py-2 text-[13px]">
              {onlyYours(found.extra)} They stay in your group.
            </p>
          )}
          {titles.length > 0 && (
            <ul className="mt-3 flex flex-col gap-3">
              {titles.map((title) => (
                <li key={title.id} className="flex items-center gap-3">
                  <span className="h-[60px] w-10 shrink-0 overflow-hidden rounded-[8px] bg-hover">
                    {title.posterUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={title.posterUrl}
                        alt=""
                        className="size-full object-cover"
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-semibold break-words text-primary">
                      {title.name}
                    </span>
                    <span className="block text-[13px]">
                      {[title.type, title.year].filter(Boolean).join(" · ")}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Modal>
      )}
    </>
  );
}
