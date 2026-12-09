import { isBlankHtml, sanitizeHtml } from "../../lib";

const PANEL =
  "max-h-96 w-96 min-w-0 shrink overflow-y-auto rounded-lg bg-popover p-4 type-small text-popover-foreground shadow-md ring-1 ring-foreground/10";
const PROSE =
  "[&_a]:text-primary-strong [&_a]:underline [&_b]:font-semibold [&_h3]:mt-3 [&_h3]:mb-1 [&_h3]:type-body-strong [&_h3:first-child]:mt-0 [&_li]:my-0.5 [&_ol]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:my-1.5 [&_ul]:my-1.5 [&_ul]:list-disc [&_ul]:pl-5";

/** One saved text in its own card that scrolls on its own. */
function Panel({ title, html }: { title: string; html: string }) {
  return (
    <section aria-label={title} className={PANEL}>
      <p className="type-body-strong mb-2">{title}</p>
      <div className={PROSE} dangerouslySetInnerHTML={{ __html: sanitizeHtml(html) }} />
    </section>
  );
}

/** The saved job posting and, to its right, the cover letter sent with it; either one can be missing. */
export function PostingPreview({ posting, coverLetter }: { posting: string; coverLetter: string }) {
  return (
    <div className="flex max-w-[calc(100vw-2rem)] items-start gap-3">
      {isBlankHtml(posting) ? null : <Panel title="Job posting" html={posting} />}
      {isBlankHtml(coverLetter) ? null : <Panel title="Cover letter" html={coverLetter} />}
    </div>
  );
}
