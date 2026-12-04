import type { NextConfig } from "next";

// Settings (JWT_SECRET, API_URL, ...) live in the root .env.local, shared with the API. Next.js only reads .env files
// in apps/web, so load it here. Variables already set (Vercel, CI) win; no file there is fine.
try {
  process.loadEnvFile("../../.env.local");
} catch {
  // No .env.local file: the variables come from the environment.
}

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Workspace packages ship TypeScript source.
  transpilePackages: ["@repo/shared", "@repo/ui"],
  env: {
    // Baked into the build; the update banner compares it with what /version returns. Vercel sets
    // VERCEL_DEPLOYMENT_ID on every build.
    APP_VERSION: process.env.VERCEL_DEPLOYMENT_ID ?? "local",
  },
  experimental: {
    // Failed navigations and server actions wait for the connection and retry instead of throwing;
    // `useOffline` (the offline banner) reports the state.
    useOffline: true,
  },
  async headers() {
    return [
      {
        // Exercise drawings never change at a path; phones keep them, so they show at the gym without signal.
        source: "/exercise-guide/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      {
        // Phones must always fetch the latest service worker.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
      // Content files (interview answers) are bundled as strings, so nothing reads the disk at runtime.
      "*.md": {
        type: "raw",
      },
    },
  },
};

export default nextConfig;
