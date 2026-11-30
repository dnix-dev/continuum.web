import type { NextConfig } from "next";
import { lanAddresses } from "./src/lib/lanAddresses";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // Development only: lets phones on your network open the dev server. Read at
  // start-up, so restart after changing networks.
  allowedDevOrigins: lanAddresses(),
  // The default bottom-left badge covers the sidebar's Settings button.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
