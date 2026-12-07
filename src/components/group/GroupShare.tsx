"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { useLibrary } from "@/context/LibraryProvider";

/**
 * Sharing a group: a link anyone signed in can open to see its titles and
 * copy them. Stopping kills the link; copies people made stay.
 */
export function GroupShare({
  groupId,
  name,
}: {
  groupId: string;
  name: string;
}) {
  const { shares, shareGroup, unshareGroup } = useLibrary();
  const token = shares[groupId];
  const [copied, setCopied] = useState(false);
  const [stopping, setStopping] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = async () => {
    if (!token) return;
    const url = `${window.location.origin}/share/${token}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      // Clipboard refused (e.g. not a secure page): the link is still shown.
    }
  };

  if (!token) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-tint p-3">
        <p className="min-w-0 text-[12.5px] text-secondary min-[720px]:text-sm">
          Share the titles in {name}. Progress and notes stay private.
        </p>
        <Button variant="soft" onClick={() => shareGroup(groupId)}>
          Share group
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2 rounded-[14px] bg-tint p-3">
      <p className="text-[12.5px] text-secondary min-[720px]:text-sm">
        Anyone signed in with this link can see the titles in {name}.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <code className="min-w-0 flex-1 truncate rounded-[10px] bg-hover px-2.5 py-2 text-[12px] text-primary">
          {`/share/${token}`}
        </code>
        <Button variant="soft" onClick={copy}>
          {copied ? "Copied" : "Copy link"}
        </Button>
        <Button variant="soft" onClick={() => setStopping(true)}>
          Stop sharing
        </Button>
      </div>
      {stopping && (
        <ConfirmDialog
          title="Stop sharing this group?"
          message={`The link to ${name} will stop working. Anyone who already copied it keeps their copy, and your titles stay as they are.`}
          confirmLabel="Stop sharing"
          onConfirm={() => {
            unshareGroup(groupId);
            setStopping(false);
          }}
          onCancel={() => setStopping(false)}
        />
      )}
    </div>
  );
}
