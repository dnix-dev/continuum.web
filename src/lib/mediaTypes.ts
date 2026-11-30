import type { BuiltInType, MediaType, TypeAction } from "@/types/media";

export interface TypeInfo {
  label: string;
  action: TypeAction;
  /** What one entry is called. `null` for movies, which go by title. */
  unit: string | null;
}

const episode = (label: string): TypeInfo => ({
  label,
  action: "watch",
  unit: "episode",
});
const chapter = (label: string): TypeInfo => ({
  label,
  action: "read",
  unit: "chapter",
});

/** The one table of built-in types. Their order is the order they're listed. */
export const BUILT_IN: Record<BuiltInType, TypeInfo> = {
  series: episode("TV Series"),
  movie: { label: "Movie", action: "watch", unit: null },
  collection: { label: "Collection", action: "watch", unit: null },
  anime: episode("Anime"),
  manga: chapter("Manga"),
  manhwa: chapter("Manhwa"),
  manhua: chapter("Manhua"),
  novel: chapter("Novel"),
};

export const ACTIONS: Record<TypeAction, string> = {
  watch: "Watch",
  read: "Read",
  listen: "Listen",
  complete: "Complete",
};

export const isCustomType = (type: MediaType) => type.startsWith("custom:");

/** A user's own type, carried in the value: `custom:<action>:<unit>:<name>`. */
export const makeCustomType = (
  action: TypeAction,
  unit: string,
  name: string,
): MediaType => `custom:${action}:${unit.toLowerCase()}:${name}`;

export function typeInfo(type: MediaType): TypeInfo {
  if (!isCustomType(type)) return BUILT_IN[type as BuiltInType];
  const [, action, unit, ...name] = type.split(":");
  // The name comes last, so it may contain colons.
  return { label: name.join(":"), action: action as TypeAction, unit };
}

export const typeLabel = (type: MediaType) => typeInfo(type).label;
