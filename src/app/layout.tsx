import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { InlineScript } from "@/components/ui/InlineScript";
import { ToastProvider } from "@/components/ui/toast/ToastProvider";
import { AuthProvider } from "@/context/AuthProvider";
import { ThemeProvider } from "@/context/ThemeProvider";
import { Analytics } from "@/components/Analytics";
import { BackToTop } from "@/components/layout/BackToTop";
import { ThemeSync } from "@/components/ThemeSync";
import { SITE_URL } from "@/lib/siteUrl";
import { themeScript } from "@/lib/theme";
import "./globals.css";

// Self-hosted by Next at build time, so no request goes to Google when the page loads.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

// For the name "Continuum" and the h1 and h2 headings only.
const brand = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-brand-face",
  display: "swap",
});

export const metadata: Metadata = {
  // Makes every page's address whole, in its canonical link and share tags.
  metadataBase: new URL(SITE_URL),
  title: "Continuum",
  description:
    "Stop forgetting the last episode or chapter you got to, or whether you finished that movie.",
  applicationName: "Continuum",
  // iPhone and iPad: open full screen from the home screen, with the app's name under its icon.
  appleWebApp: {
    capable: true,
    title: "Continuum",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${brand.variable}`}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ThemeSync />
            <ToastProvider>
              {children}
              {/* For every page that scrolls the window; the app brings its own. */}
              <BackToTop />
            </ToastProvider>
          </AuthProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  );
}
