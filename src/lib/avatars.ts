/** Drawings in `public/avatars`, offered as profile pictures. */
export const AVATARS = [
  { id: "popcorn", label: "Popcorn" },
  { id: "clapper", label: "Clapperboard" },
  { id: "reel", label: "Film reel" },
  { id: "retro-tv", label: "Retro TV" },
  { id: "book", label: "Open book" },
  { id: "bookmark", label: "Bookmark" },
  { id: "cat", label: "Cat" },
  { id: "fox", label: "Fox" },
  { id: "ghost", label: "Ghost" },
  { id: "robot", label: "Robot" },
  { id: "star", label: "Star" },
  { id: "planet", label: "Planet" },
] as const;

export const avatarPath = (id: string) => `/avatars/${id}.svg`;

export const isPreset = (id: string) =>
  AVATARS.some((avatar) => avatar.id === id);

export const AVATAR_SIZE = 256;
/** Uploads are shrunk in the browser first (typically 10 to 25 kB), so this is generous. */
export const MAX_AVATAR_BYTES = 60_000;
