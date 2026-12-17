export const MAX_NAME = 120;

/** The most a display name can be changed to: it shows in small places. */
export const MAX_DISPLAY_NAME = 40;

/** The trimmed display name for a rename, or `null` if empty or over 40. */
export function cleanDisplayName(name: string) {
  const trimmed = name.trim();
  return trimmed && trimmed.length <= MAX_DISPLAY_NAME ? trimmed : null;
}

/** The trimmed name, or `null` if it is empty or too long. */
export function cleanName(name: string) {
  const trimmed = name.trim();
  return trimmed && trimmed.length <= MAX_NAME ? trimmed : null;
}
