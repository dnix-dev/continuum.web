export const MAX_NAME = 120;

/** The trimmed name, or `null` if it is empty or too long. */
export function cleanName(name: string) {
  const trimmed = name.trim();
  return trimmed && trimmed.length <= MAX_NAME ? trimmed : null;
}
