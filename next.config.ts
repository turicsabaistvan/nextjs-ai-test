import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Emit a self-contained server bundle for lightweight container images.
  output: "standalone",
};

export default nextConfig;
