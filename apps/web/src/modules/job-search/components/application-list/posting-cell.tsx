import { ExternalLink } from "lucide-react";
import type { Application } from "@repo/shared/job-search";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@repo/ui/components/hover-card";
import { hostOf, isBlankHtml } from "../../lib";
import { PostingPreview } from "./posting-preview";

/** The posting's site as a link; hovering it shows the posting and the cover letter as they were saved. */
export function PostingCell({ app }: { app: Application }) {
  const hasText = !isBlankHtml(app.posting) || !isBlankHtml(app.coverLetter);
  if (!app.link && !hasText) return <span className="text-muted-foreground">–</span>;

  const label = app.link ? (
    <>
      <span className="truncate">{hostOf(app.link)}</span>
      <ExternalLink className="size-3.5 shrink-0" strokeWidth={1.75} aria-hidden />
    </>
  ) : isBlankHtml(app.posting) ? (
    "Cover letter"
  ) : (
    "Saved posting"
  );
  const linkProps = app.link
    ? { href: app.link, target: "_blank", rel: "noopener noreferrer", "aria-label": `Job posting for ${app.company}` }
    : {};
  const className = app.link
    ? "inline-flex max-w-full items-center gap-1 text-primary-strong hover:underline"
    : "rounded-sm text-muted-foreground underline decoration-dotted underline-offset-4 outline-none focus-visible:outline-2 focus-visible:outline-ring";

  if (!hasText) {
    return (
      <a {...linkProps} className={className}>
        {label}
      </a>
    );
  }
  return (
    <HoverCard>
      <HoverCardTrigger
        delay={300}
        {...linkProps}
        render={app.link ? undefined : <span tabIndex={0} />}
        className={className}
      >
        {label}
      </HoverCardTrigger>
      {/* No card of its own: the posting and the letter are each a card, side by side. */}
      <HoverCardContent side="bottom" align="start" className="w-auto bg-transparent p-0 shadow-none ring-0">
        <PostingPreview posting={app.posting} coverLetter={app.coverLetter} />
      </HoverCardContent>
    </HoverCard>
  );
}
