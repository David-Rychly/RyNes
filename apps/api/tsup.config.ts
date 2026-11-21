import { defineConfig } from "tsup";

export default defineConfig({
  // index: local server with listen(). vercel: the app for the Vercel Function in api/index.js.
  entry: ["src/index.ts", "src/vercel.ts"],
  format: ["esm"],
  target: "node22",
  clean: true,
  // Workspace packages ship TS source, so bundle them into the output.
  noExternal: [/^@repo\//],
});
