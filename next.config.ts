import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Link previews use invitation artwork. Video illustrations are served as static files.
  outputFileTracingExcludes: {
    "/w/*/card": ["./public/videos/**/*"],
  },
  outputFileTracingIncludes: {
    "/w/*/card": [
      "./public/fonts/collection/*.woff2",
      "./public/weddings/**/*.webp",
      "./public/weddings/collection/*.svg",
      "./public/invitation/*.webp",
    ],
  },
};

export default nextConfig;
