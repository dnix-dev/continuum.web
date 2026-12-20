"use client";

import { useEffect, useState } from "react";
import { ArchiveIcon, DownloadIcon, InfoIcon } from "@/components/ui/icons";
import { useAuth } from "@/context/AuthProvider";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";
import { isDemoEmail } from "@/lib/demo";
import { PANEL_ACTION } from "./card";
import { RestoreBackup } from "./RestoreBackup";
import { PanelText, SettingsPanel } from "./SettingsPanel";

const TINTED =
  "bg-(--soft2) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** The browser doesn't say when a download starts, so this is how long to wait. */
const PREPARING_MS = 3000;

/** A link to the file; for a moment after a press it says it is on its way. */
function DownloadBackup({ empty }: { empty: boolean }) {
  const [preparing, setPreparing] = useState(false);
  useEffect(() => {
    if (!preparing) return;
    const timer = window.setTimeout(() => setPreparing(false), PREPARING_MS);
    return () => window.clearTimeout(timer);
  }, [preparing]);

  if (empty) {
    return (
      <button
        type="button"
        disabled
        className={cn(PANEL_ACTION, TINTED, "opacity-50")}
      >
        <DownloadIcon />
        Download backup
      </button>
    );
  }
  return (
    <a
      href="/api/backup"
      download
      aria-disabled={preparing || undefined}
      onClick={(event) => {
        // Already on its way: don't ask for a second copy.
        if (preparing) event.preventDefault();
        else {
          // The file is named by the time where you are, not the server's.
          const offset = new Date().getTimezoneOffset();
          event.currentTarget.href = `/api/backup?offset=${offset}`;
          setPreparing(true);
        }
      }}
      className={cn(PANEL_ACTION, TINTED, preparing && "cursor-default")}
    >
      {preparing ? (
        <span
          aria-hidden="true"
          className="size-[18px] animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
        />
      ) : (
        <DownloadIcon />
      )}
      {preparing ? "Preparing…" : "Download backup"}
    </a>
  );
}

/** A copy of your library to keep as a file, and to add back. */
export function BackupCard() {
  const { library } = useLibrary();
  const empty = library.length === 0;
  const { user } = useAuth();
  const demo = user ? isDemoEmail(user.email) : false;
  return (
    <SettingsPanel
      id="backup"
      icon={<ArchiveIcon />}
      title="Backup"
      // Below the words until there is room for both side by side.
      asideClassName="col-span-3 row-start-3 mt-3.5 flex flex-col gap-2.5 @min-[500px]:col-span-2 @min-[500px]:col-start-2 @min-[500px]:flex-row @min-[500px]:flex-wrap @min-[860px]:col-span-1 @min-[860px]:col-start-3 @min-[860px]:row-span-2 @min-[860px]:row-start-1 @min-[860px]:mt-0 @min-[860px]:max-w-[390px] @min-[860px]:self-center @min-[860px]:justify-end"
      aside={
        <>
          <DownloadBackup empty={empty} />
          <RestoreBackup />
        </>
      }
    >
      <PanelText>
        Download your titles, progress, notes and groups as a file, or add one
        back.
      </PanelText>
      {demo && (
        <PanelText className="mt-2 font-medium text-primary">
          To keep this demo library: download a backup, log out, sign up, then
          restore the file here.
        </PanelText>
      )}
      <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-[18px] font-medium text-muted [&_svg]:mt-0.5 [&_svg]:size-3.5">
        <InfoIcon />
        <span>
          Posters you uploaded aren&apos;t included.
          {empty && " Add a title to download a backup."}
        </span>
      </p>
    </SettingsPanel>
  );
}
