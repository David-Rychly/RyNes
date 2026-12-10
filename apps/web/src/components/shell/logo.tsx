import Link from "next/link";

/** The RN monogram, drawn as strokes so it stays sharp from the 16px favicon up. Same paths as the icons in `public/`. */
function LogoMark() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-[78%]"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4.5 18V6h3.7a3 3 0 0 1 0 6H4.5M8 12l3 6" />
      <path d="M14 18v-7.5l5.5 7.5v-7.5" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-3 rounded-md" aria-label="Family App home">
      <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">
        <LogoMark />
      </span>
      <span className="font-display text-[17px] font-semibold tracking-[-0.01em] max-sm:hidden">Family</span>
    </Link>
  );
}
