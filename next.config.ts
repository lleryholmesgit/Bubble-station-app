import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typedRoutes: false,
  distDir: ".next-cache",
  outputFileTracingRoot: path.join(__dirname)
};

export default nextConfig;