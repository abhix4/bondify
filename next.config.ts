import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
