import { useState, type MouseEvent } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import type { Application, Cv } from "@repo/shared/job-search";
import { Badge } from "@repo/ui/components/badge";
import { formatDate, isBlankHtml, type ApplicationDraft } from "../../../lib";
import { AppliedChecks } from "./applied-checks";
import { CvDialog } from "./cv-dialog";
import { EntryToggle } from "./entry-toggle";
import { RichTextField } from "./rich-text-field";
import { TimelineItem } from "./timeline-item";

/** The first stop: the day of applying, and the posting, CV version and letter that were sent. It opens into the job posting and the cover letter. */
export function AppliedEntry({
  application,
  cvs,
  today,
}: {
  /** Null for a new application, which opens this entry so the posting can be pasted. */
  application: Application | null;
  cvs: Cv[];
  today: string;
}) {
  const { control, setValue, formState } = useFormContext<ApplicationDraft>();
  const [appliedOn, isDraft, cvId, posting, coverLetter] = useWatch({
    control,
    name: ["appliedOn", "isDraft", "cvId", "posting", "coverLetter"],
  });
  const { errors } = formState;
  const [picked, setPicked] = useState(application === null);
  const open = picked || !!errors.posting || !!errors.coverLetter;
  const cv = cvs.find((c) => c.id === cvId);
  const set = (name: "posting" | "coverLetter") => (html: string) =>
    setValue(name, html, { shouldDirty: true });
  // The whole summary opens it. The toggle and the CV button handle their own clicks, and clicks in the CV
  // dialog bubble up through React's portal without being inside this box.
  const toggleFromSummary = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as Element;
    if (!e.currentTarget.contains(target) || target.closest("button, a, input")) return;
    setPicked(!open);
  };

  return (
    <TimelineItem dot="applied" last>
      {/* Mouse only: the toggle button inside is what the keyboard and screen readers use. */}
      <div
        onClick={toggleFromSummary}
        className="-mx-2 -my-1 cursor-pointer rounded-md px-2 py-1 transition-colors hover:bg-secondary"
      >
        <EntryToggle open={open} panel="applied-details" onToggle={() => setPicked(!open)}>
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="type-num">{appliedOn ? formatDate(appliedOn, today) : "No date"}</span>
            <Badge variant="secondary">{isDraft ? "Saved" : "Applied"}</Badge>
          </span>
        </EntryToggle>
        <AppliedChecks
          items={[
            { done: !isBlankHtml(posting), yes: "Job posting saved", no: "No job posting" },
            {
              done: !!cv,
              yes: `CV: ${cv?.description}`,
              no: "No CV version",
              action: <CvDialog cvs={cvs} today={today} />,
            },
            { done: !isBlankHtml(coverLetter), yes: "Cover letter added", no: "No cover letter" },
          ]}
        />
      </div>
      <div id="applied-details" hidden={!open} className="mt-4 flex flex-col gap-5">
        <RichTextField
          title="Job posting"
          description="Paste it straight from the job board, the formatting comes with it. Handy when the ad disappears."
          initialHtml={application?.posting ?? ""}
          error={errors.posting?.message}
          onChange={set("posting")}
        />
        <RichTextField
          title="Cover letter"
          description="The letter you sent with this application, so you know what you promised when they call."
          initialHtml={application?.coverLetter ?? ""}
          error={errors.coverLetter?.message}
          onChange={set("coverLetter")}
        />
      </div>
    </TimelineItem>
  );
}
