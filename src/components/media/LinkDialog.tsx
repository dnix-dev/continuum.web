"use client";

import type { RefObject } from "react";
import { BoldNames } from "@/components/ui/BoldNames";
import { Button } from "@/components/ui/Button";
import { CheckIcon, LinkIcon, TrashIcon } from "@/components/ui/icons";
import { Modal, MODAL_BUTTON } from "@/components/ui/modal/Modal";
import { cn } from "@/lib/cn";
import type { Entry, MediaItem } from "@/types/media";
import { useLinkForm } from "./useLinkForm";

/**
 * A link of your own for a title, and a name for it if you like. It opens
 * from the title page. Only you see it, unless you share it with a group.
 */
export function LinkDialog({
  item,
  entry,
  kind,
  onClose,
  returnFocus,
}: {
  item: MediaItem;
  /** A collection's film: its own link, not the title's. */
  entry?: Entry;
  kind?: "watch" | "read";
  onClose: () => void;
  returnFocus?: RefObject<HTMLElement | null>;
}) {
  const form = useLinkForm({ item, entry, kind, onDone: onClose });
  const { fields, submit, invalid, changed, current, remove, first } = form;

  return (
    <Modal
      title="Link"
      size="fields"
      icon={
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-[12px] bg-(--soft) text-accent shadow-[inset_0_0_0_1px_var(--bord)] [&_svg]:size-5"
        >
          <LinkIcon />
        </span>
      }
      description={
        <>
          A link for <BoldNames names={[entry?.title ?? item.title]} />. Only
          you see it unless you share it.
        </>
      }
      onClose={onClose}
      finalFocus={returnFocus}
      initialFocus={first}
      footer={
        <div className="flex w-full flex-wrap items-center gap-2.5 sm:flex-nowrap">
          {current && (
            <button
              type="button"
              onClick={remove}
              className="order-last inline-flex h-12 w-full items-center justify-center gap-2 rounded-[12px] bg-[color-mix(in_srgb,var(--danger)_10%,transparent)] px-4 text-[14px] font-semibold text-danger outline-none hover:bg-[color-mix(in_srgb,var(--danger)_16%,transparent)] focus-visible:shadow-[0_0_0_3px_var(--ring)] sm:order-first sm:mr-auto sm:h-10 sm:w-auto [&_svg]:size-4"
            >
              <TrashIcon />
              Remove
            </button>
          )}
          <Button
            variant="soft"
            className={cn(MODAL_BUTTON, "h-12 flex-1 sm:h-10 sm:flex-none")}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            form="source-form"
            disabled={invalid || !changed}
            className={cn(
              MODAL_BUTTON,
              "h-12 flex-1 shadow-[0_6px_16px_-4px_var(--glow)] sm:h-10 sm:flex-none [&_svg]:size-4",
            )}
          >
            <CheckIcon />
            Save
          </Button>
        </div>
      }
    >
      <form id="source-form" onSubmit={submit} noValidate>
        {fields}
      </form>
    </Modal>
  );
}
