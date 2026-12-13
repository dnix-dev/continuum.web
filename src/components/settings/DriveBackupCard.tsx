"use client";

import { useEffect, useState } from "react";
import { backUpNow, loadDriveStatus } from "@/app/app/driveActions";
import { LinkIcon, UploadIcon } from "@/components/ui/icons";
import { connectGoogleDrive } from "@/lib/authActions";
import { cn } from "@/lib/cn";
import type { DriveStatus } from "@/server/driveBackup";
import { PANEL_ACTION } from "./card";
import { RestoreBackup } from "./RestoreBackup";
import { PanelText, SettingsPanel } from "./SettingsPanel";

const TINTED =
  "bg-(--soft2) text-(--accent-strong) shadow-[inset_0_0_0_1px_var(--bord)] focus-visible:shadow-[0_0_0_3px_var(--ring)]";

/** What Google said when it sent the person back here, read once and cleared. */
function useComingBack() {
  const [came] = useState<"connected" | "failed" | null>(() => {
    if (typeof window === "undefined") return null;
    const result = new URL(window.location.href).searchParams.get("drive");
    return result === "connected" || result === "failed" ? result : null;
  });
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("drive")) return;
    url.searchParams.delete("drive");
    window.history.replaceState(null, "", url);
  }, []);
  return came;
}

/**
 * Lets the account keep a copy of its library in a folder of its own Google
 * Drive, which only this app can see. Shown where Google sign-in is set up.
 */
export function DriveBackupCard() {
  // `undefined` until asked; `null` if it couldn't be.
  const [status, setStatus] = useState<DriveStatus | null>();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState("");
  const [saving, setSaving] = useState(false);
  const [said, setSaid] = useState("");
  const came = useComingBack();

  useEffect(() => {
    void loadDriveStatus().then(setStatus);
  }, []);

  const connect = async () => {
    setBusy(true);
    setFailed("");
    try {
      // On success the page is left for Google.
      await connectGoogleDrive();
    } catch (error) {
      setFailed((error as Error).message);
      setBusy(false);
    }
  };

  const backUp = async () => {
    setSaving(true);
    setSaid("");
    const outcome = await backUpNow();
    setSaid(
      outcome === "saved" || outcome === "unchanged"
        ? "Your library is backed up."
        : outcome === "recent"
          ? "A copy was just saved. Give it a minute."
          : outcome === "reconnect"
            ? ""
            : "The backup didn't go through. Try again in a moment.",
    );
    setStatus(await loadDriveStatus());
    setSaving(false);
  };

  if (!status?.available) return null;
  // Connected, but Google has since taken the access away.
  const lapsed = !status.connected || status.error === "reconnect";

  return (
    <SettingsPanel
      id="drive-backup"
      icon={<UploadIcon />}
      title="Google Drive backup"
      asideClassName="col-span-3 row-start-3 mt-3.5 flex flex-col gap-2.5 @min-[500px]:col-span-2 @min-[500px]:col-start-2 @min-[500px]:flex-row @min-[500px]:flex-wrap @min-[860px]:col-span-1 @min-[860px]:col-start-3 @min-[860px]:row-span-2 @min-[860px]:row-start-1 @min-[860px]:mt-0 @min-[860px]:max-w-[390px] @min-[860px]:justify-end @min-[860px]:self-center"
      aside={
        lapsed ? (
          <button
            type="button"
            onClick={connect}
            disabled={busy}
            className={cn(PANEL_ACTION, TINTED, busy && "opacity-60")}
          >
            <LinkIcon />
            {busy
              ? "Opening Google…"
              : status.error === "reconnect"
                ? "Reconnect Google Drive"
                : "Connect Google Drive"}
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={backUp}
              disabled={saving}
              className={cn(PANEL_ACTION, TINTED, saving && "opacity-60")}
            >
              <UploadIcon />
              {saving ? "Backing up…" : "Back up now"}
            </button>
            <RestoreBackup source="drive" />
          </>
        )
      }
    >
      <PanelText>
        Keep a copy of your library in a private folder of your own Google
        Drive. Only Continuum can see that folder, and nothing else in your
        Drive is read.
      </PanelText>
      {!lapsed && (
        <p className="mt-2 text-[0.84375rem] text-secondary">
          {status.lastAt
            ? `Backed up ${new Date(status.lastAt).toLocaleString([], {
                dateStyle: "medium",
                timeStyle: "short",
              })}. A new copy is saved every day, replacing the last.`
            : "Connected. The first copy is saved within a day, or press Back up now."}
        </p>
      )}
      {said && (
        <p role="status" className="mt-1.5 text-[0.84375rem] text-accent-hover">
          {said}
        </p>
      )}
      {status.error === "reconnect" && (
        <p role="alert" className="mt-2 text-[0.84375rem] text-danger">
          Google no longer lets Continuum use your Drive. Connect again to keep
          backing up.
        </p>
      )}
      {status.error === "failed" && !lapsed && (
        <p role="alert" className="mt-1.5 text-[0.84375rem] text-danger">
          The last backup didn&apos;t go through. It will try again tomorrow.
        </p>
      )}
      {came === "connected" && status.connected && !said && (
        <p role="status" className="mt-1.5 text-[0.84375rem] text-accent-hover">
          Google Drive is connected.
        </p>
      )}
      {(failed || (came === "failed" && !status.connected)) && (
        <p role="alert" className="mt-2 text-[0.84375rem] text-danger">
          {failed ||
            "Google Drive wasn't connected. Use the Google account with the same email as this one, and allow the folder."}
        </p>
      )}
    </SettingsPanel>
  );
}
