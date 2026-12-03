import type { NextConfig } from "next";

const isGithubPages = process.env.GITHUB_PAGES === "true";

// A static export is the default so a plain `npm run build` always produces
// `out/index.html` for the GitHub Pages deployment. The Docker image opts back
// into the Node.js server with `NEXT_OUTPUT=standalone`.
const output: NextConfig["output"] =
  process.env.NEXT_OUTPUT === "standalone" ? "standalone" : "export";

const nextConfig: NextConfig = {
  output,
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
