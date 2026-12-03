import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: isGithubPages ? "export" : "standalone",
  basePath: isGithubPages ? "/nextjs-ai-test" : "",
  assetPrefix: isGithubPages ? "/nextjs-ai-test/" : undefined,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
