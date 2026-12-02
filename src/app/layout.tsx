import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import { InlineScript } from "@/components/ui/InlineScript";
import { AuthProvider } from "@/context/AuthProvider";
import { ThemeProvider } from "@/context/ThemeProvider";
import { ThemeSync } from "@/components/ThemeSync";
import { themeScript } from "@/lib/theme";
import "./globals.css";

// Self-hosted by Next at build time, so no request goes to Google when the page loads.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Continuum",
  description:
    "Stop forgetting the last episode or chapter you got to, or whether you finished that movie.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <head>
        <InlineScript html={themeScript} />
      </head>
      <body>
        <ThemeProvider>
          <AuthProvider>
            <ThemeSync />
            {children}
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
