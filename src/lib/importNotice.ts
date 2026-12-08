// Carries "a group was just imported" across the full load from the shared page
// to the app, to be said once.
const KEY = "continuum-imported";

export type ImportNotice = { group: string; sharer: string };

export function leaveImportNotice(notice: ImportNotice) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(notice));
  } catch {}
}

/** The note left, if any; reading it removes it. */
export function takeImportNotice(): ImportNotice | null {
  try {
    const saved = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
    return saved ? (JSON.parse(saved) as ImportNotice) : null;
  } catch {
    return null;
  }
}
