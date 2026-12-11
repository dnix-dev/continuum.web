import type { Metadata } from "next";

const DESCRIPTION =
  "Stop forgetting the last episode or chapter you got to, or whether you finished that movie.";

const IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Continuum: remembers where you left off",
};

/**
 * The tags a public page needs to be found and shared: its own address (so a
 * link with extras counts as the same page) and what a shared link shows.
 * Addresses are made whole from `metadataBase` in the root layout.
 */
export function pageMeta({
  title,
  description = DESCRIPTION,
  path,
}: {
  title: string;
  description?: string;
  /** The page's address on this site, such as "/about". */
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: "Continuum",
      title,
      description,
      url: path,
      images: [IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [IMAGE.url],
    },
  };
}
