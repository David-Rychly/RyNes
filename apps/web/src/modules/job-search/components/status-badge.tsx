import type { ComponentProps } from "react";
import type { Status } from "@repo/shared/job-search";
import { PencilLine } from "lucide-react";
import { Badge } from "@repo/ui/components/badge";
import { STATUS_LABEL } from "../constants";
import type { Silence } from "../lib";

const VARIANT: Record<Status, ComponentProps<typeof Badge>["variant"]> = {
  sent: "secondary",
  waiting: "primary",
  offer: "success",
  denied: "destructive",
  withdrawn: "outline",
  draft: "default",
};

/** Where an application stands, as a word on a chip. */
export function StatusBadge({ status }: { status: Status }) {
  return (
    <Badge
      variant={VARIANT[status]}
      // A draft waits on you, not on them: filled orange in every scheme.
      className={status === "draft" ? "bg-attention text-background" : undefined}
    >
      {status === "draft" ? <PencilLine data-icon="inline-start" strokeWidth={1.75} /> : null}
      {STATUS_LABEL[status]}
    </Badge>
  );
}

/** Ghosted or Ignored; the hint says since when. */
export function SilenceBadge({ silence }: { silence: Silence }) {
  return (
    <Badge variant="warning" title={silence.hint} className="border border-current">
      {silence.kind === "ghosted" ? "Ghosted" : "Ignored"}
    </Badge>
  );
}
