import type { ReactNode } from "react";
import {
  BoltIcon,
  BookIcon,
  ClapperIcon,
  ClosedBookIcon,
  FolderIcon,
  LayersIcon,
  ScrollIcon,
  TvIcon,
} from "@/components/ui/icons";
import type { MediaType } from "@/types/media";

const ICONS: Partial<Record<MediaType, ReactNode>> = {
  series: <TvIcon />,
  movie: <ClapperIcon />,
  collection: <LayersIcon />,
  anime: <BoltIcon />,
  manga: <BookIcon />,
  manhwa: <ScrollIcon />,
  manhua: <ScrollIcon />,
  novel: <ClosedBookIcon />,
};

/** The icon for a media type, in one place for the Categories cards and the Monthly rows; a folder for types without their own. */
export function TypeIcon({ type }: { type: MediaType }) {
  return <>{ICONS[type] ?? <FolderIcon />}</>;
}
