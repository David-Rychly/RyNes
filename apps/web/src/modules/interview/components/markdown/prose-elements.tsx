import type { Components } from "react-markdown";

/** Answer text in the app's type styles. Code blocks are handled in markdown.tsx. */
export const PROSE_ELEMENTS: Components = {
  p: ({ children }) => <p className="max-w-[72ch]">{children}</p>,
  strong: ({ children }) => <strong className="font-semibold text-foreground">{children}</strong>,
  a: ({ href, children }) => (
    <a href={href} className="text-primary-strong underline underline-offset-2">
      {children}
    </a>
  ),
  ul: ({ children }) => <ul className="flex max-w-[72ch] list-disc flex-col gap-1.5 pl-5">{children}</ul>,
  ol: ({ children }) => <ol className="flex max-w-[72ch] list-decimal flex-col gap-1.5 pl-5">{children}</ol>,
  li: ({ children }) => <li className="pl-1 marker:text-subtle [&>ul]:mt-1.5 [&>figure]:my-2">{children}</li>,
  blockquote: ({ children }) => <blockquote className="border-l-2 pl-3 text-muted-foreground">{children}</blockquote>,
  table: ({ children }) => (
    <div className="overflow-x-auto rounded-md border">
      <table className="w-full min-w-[480px] border-collapse text-left type-small">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="border-b bg-surface-3 px-3 py-2 font-semibold">{children}</th>,
  td: ({ children }) => <td className="border-t px-3 py-2 align-top first:font-semibold">{children}</td>,
};
