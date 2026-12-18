// Generates src/styles/theme.css and src/lib/schemes.ts from tokens.json.
// tokens.json is a copy of the Family App Design System's tokens; edit it there, copy it here, then run `pnpm --filter @repo/ui build:theme`.
import { readFileSync, writeFileSync } from "node:fs";

const root = new URL("../", import.meta.url);
const tokens = JSON.parse(readFileSync(new URL("tokens.json", root), "utf8"));

const themes = tokens.color.themes;
const first = themes[0].id;
const colorValue = (token, theme) =>
  typeof token.value === "string" ? (theme === first ? token.value : undefined) : token.value[theme];

const lines = [];
const out = (s = "") => lines.push(s);

out("/* Family App theme. GENERATED from packages/ui/tokens.json by scripts/build-theme.mjs. Do not edit by hand. */");
out();
out("/* The app is dark only: <html class=\"dark\">. shadcn components style it with dark: classes. */");
out("@custom-variant dark (&:where(.dark, .dark *));");
out();
out("/* Layer 1: design tokens, one block per color scheme. The scheme is the data-theme attribute on <html>. */");
for (const theme of themes) {
  out(`${theme.id === first ? ":root, " : ""}[data-theme="${theme.id}"] {`);
  for (const token of tokens.color.tokens) {
    const v = colorValue(token, theme.id);
    if (v) out(`  --fa-${token.name}: ${v};`);
  }
  out("  color-scheme: dark;");
  out("}");
}
out();
out(":root {");
for (const s of tokens.shadow?.tokens ?? []) out(`  --fa-${s.name}: ${s.value};`);
out();
out("  /* shadcn/ui variables, mapped onto the tokens */");
const shadcn = {
  background: "bg",
  foreground: "text",
  card: "surface-1",
  "card-foreground": "text",
  popover: "surface-1",
  "popover-foreground": "text",
  primary: "accent",
  "primary-foreground": "on-accent",
  secondary: "surface-2",
  "secondary-foreground": "text",
  muted: "surface-2",
  "muted-foreground": "text-muted",
  accent: "surface-2",
  "accent-foreground": "text",
  destructive: "danger",
  border: "border",
  input: "input",
  ring: "ring",
  "chart-1": "chart-1",
  "chart-2": "chart-2",
  "chart-3": "chart-3",
  "chart-4": "chart-4",
  "chart-5": "chart-5",
};
for (const [k, v] of Object.entries(shadcn)) out(`  --${k}: var(--fa-${v});`);
out(`  --radius: ${tokens.radius.base};`);
out("}");
out();

// Spacing: compact by default, roomy from the breakpoint up unless the person fixed it with data-density.
const density = tokens.density;
const densityLines = (mode, indent) => density.tokens.map((t) => `${indent}--fa-space-${t.name}: ${t.value[mode]};`);
out(`/* Density: compact on phones, roomy from ${density.breakpoint} up. data-density on <html> fixes it either way. */`);
out(":root {");
densityLines("compact", "  ").forEach((l) => out(l));
out("}");
out(`@media (min-width: ${density.breakpoint}) {`);
out('  :root:not([data-density="compact"]) {');
densityLines("roomy", "    ").forEach((l) => out(l));
out("  }");
out("}");
out(':root[data-density="roomy"] {');
densityLines("roomy", "  ").forEach((l) => out(l));
out("}");
out();

out("@theme inline {");
for (const k of Object.keys(shadcn)) out(`  --color-${k}: var(--${k});`);
const extra = {
  "surface-side": "surface-side",
  "surface-1": "surface-1",
  "surface-2": "surface-2",
  "surface-3": "surface-3",
  "border-strong": "border-strong",
  subtle: "text-subtle",
  "primary-strong": "accent-strong",
  "primary-soft": "accent-soft",
  success: "success",
  warning: "warning",
  attention: "attention",
  danger: "danger",
  scrim: "scrim",
};
for (const [k, v] of Object.entries(extra)) out(`  --color-${k}: var(--fa-${v});`);
// Like shadcn: every radius is a multiple of --radius.
for (const r of tokens.radius.tokens) {
  if (r.factor === undefined) continue;
  out(`  --${r.name}: ${r.factor === 1 ? "var(--radius)" : `calc(var(--radius) * ${r.factor})`};`);
}
for (const s of tokens.shadow?.tokens ?? []) out(`  --${s.name}: var(--fa-${s.name});`);
for (const t of density.tokens) out(`  --spacing-${t.name}: var(--fa-space-${t.name});`);
out("  /* Font variables come from next/font in apps/web/src/app/layout.tsx */");
out("  --font-display: var(--font-inter), " + tokens.type.families.display + ";");
out("  --font-sans: var(--font-inter), " + tokens.type.families.sans + ";");
out("  --font-heading: var(--font-display);");
out("}");
out();

out("/* Type styles from the design system: use as `type-<name>`, e.g. `type-h1`, `type-label`. */");
for (const group of tokens.type.groups) {
  for (const s of group.styles) {
    const family = s.family ?? group.family;
    out(`@utility type-${s.name} {`);
    out(`  font-family: var(--font-${family});`);
    out(`  font-size: ${s.fontSize};`);
    out(`  line-height: ${s.lineHeight};`);
    out(`  font-weight: ${s.fontWeight};`);
    if (s.letterSpacing) out(`  letter-spacing: ${s.letterSpacing};`);
    if (s.fontVariantNumeric) out(`  font-variant-numeric: ${s.fontVariantNumeric};`);
    out("}");
  }
}
out();

writeFileSync(new URL("src/styles/theme.css", root), lines.join("\n"));

function headScript() {
  const schemeIds = JSON.stringify(themes.map((t) => t.id));
  // Schemes saved under their old names keep their colour.
  const former = JSON.stringify(Object.fromEntries(themes.filter((t) => t.formerId).map((t) => [t.formerId, t.id])));
  const fixed = JSON.stringify(density.modes.map((m) => m.id).filter((id) => id !== "auto"));
  return (
    "(function(){try{var d=document.documentElement;" +
    'function c(n){var m=document.cookie.match(new RegExp("(?:^|; )"+n+"=([^;]*)"));return m&&decodeURIComponent(m[1])}' +
    `var v=c("scheme");v=${former}[v]||v;if(v&&${schemeIds}.indexOf(v)>-1)d.setAttribute("data-theme",v);` +
    `var s=c("density");if(s&&${fixed}.indexOf(s)>-1)d.setAttribute("data-density",s)` +
    "}catch(e){}})()"
  );
}

const schemes = `// GENERATED from packages/ui/tokens.json by scripts/build-theme.mjs. Do not edit by hand.
export const SCHEMES = ${JSON.stringify(themes.map((t) => ({ id: t.id, name: t.name })), null, 2)} as const;

export type SchemeId = (typeof SCHEMES)[number]["id"];

export const DEFAULT_SCHEME: SchemeId = ${JSON.stringify(first)};

export const SCHEME_COOKIE = "scheme";

export function isSchemeId(value: unknown): value is SchemeId {
  return SCHEMES.some((s) => s.id === value);
}

export const DENSITIES = ${JSON.stringify(density.modes, null, 2)} as const;

export type DensityId = (typeof DENSITIES)[number]["id"];

/** Auto: compact on phones, roomy on bigger screens. It sets no data-density attribute. */
export const DEFAULT_DENSITY: DensityId = "auto";

export const DENSITY_COOKIE = "density";

export function isDensityId(value: unknown): value is DensityId {
  return DENSITIES.some((d) => d.id === value);
}

// Runs in <head> before first paint: applies the saved scheme and spacing so there is no flash of the defaults.
export const SCHEME_SCRIPT = \`${headScript()}\`;
`;
writeFileSync(new URL("src/lib/schemes.ts", root), schemes);

console.log(`theme.css and schemes.ts written (${themes.length} schemes, ${tokens.color.tokens.length} colors)`);
