"use client";

import { useToast } from "@/components/ui/toast/ToastProvider";
import { useEffect, useRef, useState } from "react";
import { CopiedFrom } from "@/components/group/CopiedFrom";
import { DescriptionEditor } from "@/components/group/DescriptionEditor";
import {
  AddDescriptionCard,
  OwnerDescriptionCard,
} from "@/components/group/OwnerDescription";
import { useLibrary } from "@/context/LibraryProvider";
import { inGroupOrder } from "@/lib/group";
import type { BlurbOrder } from "@/lib/groupBlurb";
import { sameTitles } from "@/lib/sameTitles";
import { comparisonId } from "@/lib/ownTitles";
import type { MediaItem } from "@/types/media";

/**
 * What the creator says about a group, shown to people it is shared with.
 * Yours to write; a copy that still follows its creator shows theirs instead.
 */
export function GroupDescription({
  id,
  name,
  members,
}: {
  id: string;
  /** The group and what is in it, for a suggested description. */
  name?: string;
  members?: MediaItem[];
}) {
  const {
    descriptions,
    describeGroup,
    updatable,
    follows,
    shares,
    orders,
    kinds,
    seriesOrders,
    sharingBlocked,
  } = useLibrary();
  const shared = Boolean(shares[id]);
  const { show } = useToast();
  const from = follows[id];
  const creator = from && {
    label: updatable.has(id) ? "Created by" : "Copied from",
    name: from.creator,
    picture: from.picture,
  };
  const text = descriptions[id] ?? "";
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);
  const backToTrigger = useRef(false);

  // Closing the editor puts focus back where it was opened from.
  useEffect(() => {
    if (!editing && backToTrigger.current) {
      backToTrigger.current = false;
      trigger.current?.focus();
    }
  }, [editing]);

  // A followed group that now differs from the creator's can be shared on, and
  // then needs words of its own when the creator wrote none.
  const canShare =
    shared ||
    (!sharingBlocked &&
      !!from &&
      !sameTitles((members ?? []).map(comparisonId), from.titles));
  // Following the creator: their words, not to be changed here.
  if (updatable.has(id) && (from?.description?.trim() || !canShare)) {
    // With no words from them, their name is shown with the group's facts.
    return from?.description?.trim() ? (
      <OwnerDescriptionCard text={text} creator={creator} />
    ) : null;
  }

  // While following, the group's facts already say who created it, so the
  // cards for your own words don't say it again.
  const credit = updatable.has(id) ? undefined : creator;

  const open = () => {
    setDraft(text);
    setEditing(true);
  };
  const close = () => {
    backToTrigger.current = true;
    setEditing(false);
  };
  const changed = draft.trim() !== text;
  const save = () => {
    if (!changed) return;
    describeGroup(id, draft.trim());
    show({
      variant: "success",
      title: draft.trim() ? "Description saved" : "Description removed",
    });
    close();
  };
  // What the group's order means, so a suggestion can follow it.
  const own = orders[id];
  const order: BlurbOrder | undefined =
    kinds[id] === "series"
      ? (seriesOrders[id] ?? "custom")
      : own?.ranked
        ? "ranked"
        : own?.order.length
          ? "arranged"
          : undefined;
  if (editing) {
    return (
      <DescriptionEditor
        draft={draft}
        onChange={setDraft}
        changed={changed}
        onSave={save}
        onCancel={close}
        shared={shared}
        suggest={
          members && {
            name: name ?? "",
            order,
            titles: inGroupOrder(members, own?.order).map(
              ({ title, type, year }) => ({
                title,
                type,
                year,
              }),
            ),
          }
        }
      />
    );
  }

  if (!text) {
    return (
      <>
        <AddDescriptionCard ref={trigger} onOpen={open} />
        {credit && (
          <div className="mt-2 px-1">
            <CopiedFrom
              label={credit.label}
              name={credit.name}
              picture={credit.picture}
            />
          </div>
        )}
      </>
    );
  }

  return (
    <OwnerDescriptionCard
      ref={trigger}
      text={text}
      onEdit={open}
      creator={credit}
      shared={shared}
    />
  );
}
