import { readdirSync } from "node:fs";
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import familyDesign from "@repo/config/eslint/no-raw-colors";

// Every folder in src/modules is one module.
const modules = readdirSync(new URL("./src/modules", import.meta.url), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name);

// A module may import its own files, src/modules/types, and anything outside src/modules (through `@/`), never
// another module. A relative path leaves the module when it climbs one folder more than the file is deep, so each
// depth gets its own check: up to four folders deep, which covers modules/<id>/components/<x>/<y>/file.tsx.
const BOUNDARY_MESSAGE =
  "Modules never import from each other. Move shared code to src/components or src/lib, or go through the API.";
const moduleBoundaries = modules.flatMap((id) =>
  [0, 1, 2, 3, 4].map((depth) => ({
    files: [`src/modules/${id}/${"*/".repeat(depth)}*.{ts,tsx}`],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/modules/*", "@/modules/*/**", `!@/modules/${id}`, `!@/modules/${id}/**`, "!@/modules/types"],
              message: BOUNDARY_MESSAGE,
            },
            {
              // Out of the module's folder to anything but itself or src/modules/types.
              regex: `^(\\.\\./){${depth + 1}}(?!(${id}|types)(/|$))`,
              message: BOUNDARY_MESSAGE,
            },
          ],
        },
      ],
    },
  })),
);

const sharedCodeBoundary = {
  // Shared code may read the registry (src/modules/registry.ts) but not reach into a module.
  files: ["src/components/**/*.{ts,tsx}", "src/lib/**/*.{ts,tsx}", "src/core/**/*.{ts,tsx}"],
  rules: {
    "no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: ["@/modules/*/**"],
            message:
              "Shared code doesn't import from a module. Use src/modules/registry.ts, or move the code into the module.",
          },
        ],
      },
    ],
  },
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.{ts,tsx}"],
    plugins: { "family-design": familyDesign },
    rules: { "family-design/no-raw-colors": "error" },
  },
  {
    // Small files: ~100 lines is a soft maximum (see CLAUDE.md, "Small files").
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["**/*.stories.tsx", "**/*.test.{ts,tsx}", "**/fixtures.ts", "**/*-fixtures.ts"],
    rules: { "max-lines": ["error", { max: 100, skipBlankLines: true, skipComments: true }] },
  },
  ...moduleBoundaries,
  sharedCodeBoundary,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
