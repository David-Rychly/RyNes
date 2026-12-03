// GENERATED from packages/ui/tokens.json by scripts/build-theme.mjs. Do not edit by hand.
export const SCHEMES = [
  {
    "id": "cyan",
    "name": "Cyan"
  },
  {
    "id": "orange",
    "name": "Orange"
  },
  {
    "id": "yellow",
    "name": "Yellow"
  },
  {
    "id": "violet",
    "name": "Violet"
  },
  {
    "id": "blue",
    "name": "Blue"
  },
  {
    "id": "rose",
    "name": "Rose"
  },
  {
    "id": "neutral",
    "name": "Neutral"
  },
  {
    "id": "lime",
    "name": "Lime"
  }
] as const;

export type SchemeId = (typeof SCHEMES)[number]["id"];

export const DEFAULT_SCHEME: SchemeId = "cyan";

export const SCHEME_COOKIE = "scheme";

export function isSchemeId(value: unknown): value is SchemeId {
  return SCHEMES.some((s) => s.id === value);
}

export const DENSITIES = [
  {
    "id": "auto",
    "name": "Auto"
  },
  {
    "id": "roomy",
    "name": "Roomy"
  },
  {
    "id": "compact",
    "name": "Compact"
  }
] as const;

export type DensityId = (typeof DENSITIES)[number]["id"];

/** Auto: compact on phones, roomy on bigger screens. It sets no data-density attribute. */
export const DEFAULT_DENSITY: DensityId = "auto";

export const DENSITY_COOKIE = "density";

export function isDensityId(value: unknown): value is DensityId {
  return DENSITIES.some((d) => d.id === value);
}

// Runs in <head> before first paint: applies the saved scheme and spacing so there is no flash of the defaults.
export const SCHEME_SCRIPT = `(function(){try{var d=document.documentElement;function c(n){var m=document.cookie.match(new RegExp("(?:^|; )"+n+"=([^;]*)"));return m&&decodeURIComponent(m[1])}var v=c("scheme");v={"tide":"cyan","ember":"orange","chalk":"yellow","plum":"violet","fjord":"blue","graphite":"rose","steel":"neutral","olive":"lime"}[v]||v;if(v&&["cyan","orange","yellow","violet","blue","rose","neutral","lime"].indexOf(v)>-1)d.setAttribute("data-theme",v);var s=c("density");if(s&&["roomy","compact"].indexOf(s)>-1)d.setAttribute("data-density",s)}catch(e){}})()`;
