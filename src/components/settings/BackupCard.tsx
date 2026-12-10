"use client";

import { DownloadIcon } from "@/components/ui/icons";
import { useLibrary } from "@/context/LibraryProvider";
import { cn } from "@/lib/cn";
import { CARD, ROW_ACTION } from "./card";
import { RestoreBackup } from "./RestoreBackup";

const DOWNLOAD = cn(ROW_ACTION, "gap-2 [&_svg]:size-4");

/** A copy of your library to keep as a file, and to add back. */
export function BackupCard() {
  const { library } = useLibrary();
  const empty = library.length === 0;
  return (
    <section aria-labelledby="backup" className={CARD}>
      <h2 id="backup" className="text-body font-bold">
        Backup
      </h2>
      <div className="mt-[3px] flex flex-wrap items-center justify-between gap-3">
        <p className="min-w-0 flex-1 basis-64 text-[0.84375rem] text-secondary">
          Download your titles, progress, notes and groups as a file, or add one
          back. Posters you uploaded aren&apos;t included.
          {empty && " Add a title to download a backup."}
        </p>
        {/* Nothing to keep yet, though a file can still be restored. */}
        {empty ? (
          <button
            type="button"
            disabled
            className={cn(DOWNLOAD, "opacity-50 hover:bg-hover")}
          >
            <DownloadIcon />
            Download backup
          </button>
        ) : (
          <a href="/api/backup" download className={DOWNLOAD}>
            <DownloadIcon />
            Download backup
          </a>
        )}
        <RestoreBackup />
      </div>
    </section>
  );
}
