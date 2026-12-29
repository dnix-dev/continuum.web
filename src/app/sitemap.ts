import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteUrl";

// Only the pages anyone can open. The app itself needs a sign-in, and shared
// groups are private links, so neither is listed.
const PAGES = ["/", "/about", "/faq", "/privacy", "/terms", "/donate"];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: path === "/" ? SITE_URL : `${SITE_URL}${path}`,
  }));
}
