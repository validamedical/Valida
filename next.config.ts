import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
  experimental: {
    serverActions: { bodySizeLimit: "7mb" },
    turbopackFileSystemCacheForDev: false,
  },
  turbopack: { root: process.cwd() },
  images: {
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co", pathname: "/**" }],
  },
};

export default nextConfig;
