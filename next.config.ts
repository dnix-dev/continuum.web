import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: { root: __dirname },
  // The default bottom-left badge covers the sidebar's Settings button.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
