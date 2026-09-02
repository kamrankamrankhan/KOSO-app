import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  turbopack: {
    // Avoid picking parent /Projects/package-lock.json as workspace root
    root: path.join(__dirname),
  },
};

export default nextConfig;
