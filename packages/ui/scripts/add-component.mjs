// Adds shadcn/ui components to packages/ui: `pnpm --filter @repo/ui ui:add toggle-group`.
// The shadcn CLI only runs inside a framework app, so it runs from apps/web, whose components.json
// sends `ui` files here. Afterwards this fixes what the CLI gets wrong in a monorepo:
// - it imports `cn` from an npm package called "cn" instead of @repo/ui/lib/utils;
// - it adds that "cn" package as a dependency;
// - it stops to ask before overwriting a file, and overwrites the components the named ones depend on
//   (dialog brings button), undoing our changes to them. So it always runs with --overwrite, and files
//   you didn't name are put back as they were: name only the components you mean to add or replace.
// - its own install rewrites unrelated parts of pnpm-lock.yaml. The lockfile is put back and a plain
//   `pnpm install` adds only what the new components need.
import { execSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

const root = new URL("../../../", import.meta.url);
const SHADCN = "shadcn@4.23.1";
const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Usage: pnpm --filter @repo/ui ui:add <component...>");
  process.exit(1);
}

const run = (cmd, cwd) => execSync(cmd, { cwd: new URL(cwd, root), stdio: "inherit" });
const components = new URL("packages/ui/src/components/", root);
const named = new Set(args.filter((a) => !a.startsWith("-")).map((a) => `${a}.tsx`));
const before = new Map(
  readdirSync(components)
    .filter((name) => name.endsWith(".tsx") && !named.has(name))
    .map((name) => [name, readFileSync(new URL(name, components), "utf8")]),
);

const lockfile = new URL("pnpm-lock.yaml", root);
const lock = readFileSync(lockfile, "utf8");

const names = args.filter((a) => a !== "--overwrite");
run(`pnpm dlx ${SHADCN} add ${names.join(" ")} --yes --overwrite`, "apps/web/");

for (const [name, source] of before) {
  const file = new URL(name, components);
  if (readFileSync(file, "utf8") !== source) {
    writeFileSync(file, source);
    console.log(`Kept our ${name}; the CLI had overwritten it as a dependency.`);
  }
}

for (const name of readdirSync(components)) {
  if (!name.endsWith(".tsx")) continue;
  const file = new URL(name, components);
  const source = readFileSync(file, "utf8");
  const fixed = source.replace(/from "cn"/g, 'from "@repo/ui/lib/utils"');
  if (fixed !== source) writeFileSync(file, fixed);
}

for (const pkg of ["packages/ui/package.json", "apps/web/package.json"]) {
  const file = new URL(pkg, root);
  const json = JSON.parse(readFileSync(file, "utf8"));
  if (json.dependencies?.cn) {
    delete json.dependencies.cn;
    writeFileSync(file, JSON.stringify(json, null, 2) + "\n");
  }
}
writeFileSync(lockfile, lock);
run("pnpm install", "./");
