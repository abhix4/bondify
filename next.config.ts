import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Only files removed from public/ fall through to the price-aware preview.
  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: ["videos/portraits", "videos/illustrated", "invitation"].map((folder) => ({
        source: "/" + folder + "/:file*",
        destination: "/api/store/preview/" + folder + "/:file*",
      })),
      fallback: [],
    };
  },
  outputFileTracingExcludes: {
    "/w/*/card": ["./public/videos/**/*"],
  },
  outputFileTracingIncludes: {
    "/api/store/*": ["./vault/**/*"],
    "/api/store/preview/*": ["./vault/**/*"],
    "/w/*/card": [
      "./public/fonts/collection/*.woff2",
      "./public/weddings/**/*.webp",
      "./public/weddings/collection/*.svg",
      "./public/invitation/*.webp",
    ],
  },
};

export default nextConfig;
