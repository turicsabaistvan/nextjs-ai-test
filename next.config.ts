import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  output: isGithubPages ? "export" : "standalone",
  basePath: isGithubPages ? "/nextjs-ai-test" : "",
  assetPrefix: isGithubPages ? "/nextjs-ai-test/" : undefined,
  images: {
    unoptimized: true,
  },
  typescript: {
    // The production build only type-checks application code. Tests are
    // checked separately with `npx tsc --noEmit`, which keeps the static
    // export build working when API route handlers are omitted.
    tsconfigPath: "tsconfig.build.json",
  },
};

export default nextConfig;
