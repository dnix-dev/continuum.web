import type { NextConfig } from "next";
import { lanAddresses } from "./src/lib/lanAddresses";
import { securityHeaders } from "./src/lib/securityHeaders";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // No "X-Powered-By" header: no one needs to be told what runs the site.
  poweredByHeader: false,
  // Development only: lets phones on your network open the dev server. Read at
  // start-up, so restart after changing networks.
  allowedDevOrigins: lanAddresses(),
  // The default bottom-left badge covers the sidebar's Settings button.
  devIndicators: { position: "bottom-right" },
  // Sent with every response.
  headers: async () => [
    {
      source: "/(.*)",
      headers: securityHeaders(process.env.NODE_ENV === "development"),
    },
  ],
};

export default nextConfig;
