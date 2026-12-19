import type { NextConfig } from "next";

// Static export for GitHub Pages. BASE_PATH is "/nextstep" in production (avinashdangol.github.io/nextstep).
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
