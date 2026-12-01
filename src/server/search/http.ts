// Calls to outside sources, always from the server so keys stay here.
const TIMEOUT_MS = 8000;

export class SourceError extends Error {}

export async function getJson<T>(
  url: string,
  headers: Record<string, string> = {},
  timeout = TIMEOUT_MS,
  /** Sent as JSON, which makes it a POST. */
  body?: unknown,
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(url, {
      headers: {
        "user-agent": "Continuum/0.1",
        ...(body !== undefined && { "content-type": "application/json" }),
        ...headers,
      },
      ...(body !== undefined && {
        method: "POST",
        body: JSON.stringify(body),
      }),
      signal: AbortSignal.timeout(timeout),
      cache: "no-store",
    });
    // Sources ask callers to pause and retry when limited.
    if (response.status === 429 && attempt < 2) {
      await new Promise((resolve) => setTimeout(resolve, 2000));
      continue;
    }
    // The address is left out: it can hold what someone searched for.
    if (!response.ok) throw new SourceError(`source ${response.status}`);
    return (await response.json()) as T;
  }
}

const IMAGE_HOSTS = [
  "image.tmdb.org",
  "static.tvmaze.com",
  "covers.openlibrary.org",
  "cdn.mangaupdates.com",
];

/** Only https pictures from the sources themselves are ever shown. */
export function safeImage(url: string | null | undefined) {
  if (!url) return undefined;
  try {
    const parsed = new URL(url.replace(/^http:/, "https:"));
    return parsed.protocol === "https:" && IMAGE_HOSTS.includes(parsed.hostname)
      ? parsed.href
      : undefined;
  } catch {
    return undefined;
  }
}

/** Outside text is trimmed and cut to size before it is stored. */
export const clean = (value: unknown, fallback: string, max = 160) =>
  (typeof value === "string" ? value.trim().slice(0, max) : "") || fallback;

export const isoDate = (value: unknown) =>
  typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : undefined;

export const yearOf = (date: unknown) => {
  const iso = isoDate(date);
  return iso ? Number(iso.slice(0, 4)) : undefined;
};
