import type { NextConfig } from "next";

// Static export: `npm run build` writes a plain site to ./out that any static host can serve.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  // Set NEXT_PUBLIC_BASE_PATH when hosting under a sub-path, e.g. GitHub Pages project sites.
  basePath: process.env.NEXT_PUBLIC_BASE_PATH || undefined,
};

export default config;
