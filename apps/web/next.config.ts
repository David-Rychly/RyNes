import type { NextConfig } from "next";

// Settings (JWT_SECRET, API_URL, ...) live in the root .env, shared with the API. Next.js only reads .env files
// in apps/web, so load it here. Variables already set (Vercel, CI) win; no file there is fine.
try {
  process.loadEnvFile("../../.env");
} catch {
  // No .env file: the variables come from the environment.
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Workspace packages ship TypeScript source.
  transpilePackages: ["@repo/shared", "@repo/ui"],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
