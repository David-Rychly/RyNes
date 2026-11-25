/** Shared look for code blocks, also used by stories, which can't run the server-side highlighter. */
export const CODE_BLOCK_CLASS =
  "overflow-hidden rounded-md border bg-background [&_pre]:overflow-x-auto [&_pre]:p-4 [&_pre]:font-mono [&_pre]:text-[13px] [&_pre]:leading-5 [&_pre]:!bg-transparent";

export const LANGUAGE_LABEL: Record<string, string> = {
  js: "JavaScript",
  javascript: "JavaScript",
  ts: "TypeScript",
  typescript: "TypeScript",
  tsx: "TSX",
  css: "CSS",
  html: "HTML",
  json: "JSON",
  bash: "Shell",
  http: "HTTP",
  sql: "SQL",
  md: "Markdown",
  markdown: "Markdown",
  text: "Text",
};
