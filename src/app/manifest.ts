import type { MetadataRoute } from "next";

/** What the home screen shows once the app is added to it. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Continuum",
    short_name: "Continuum",
    description:
      "Stop forgetting the last episode or chapter you got to, or whether you finished that movie.",
    // The app itself, so it opens where you left it; signing in is asked for there.
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#ffffff",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
