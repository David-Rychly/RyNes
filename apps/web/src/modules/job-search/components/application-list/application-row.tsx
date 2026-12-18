"use client";

import type { KeyboardEvent, MouseEvent } from "react";
import { useRouter } from "next/navigation";
import type { Application } from "@repo/shared/job-search";
import { formatDate, silenceOf, statusOf } from "../../lib";
import { SilenceBadge, StatusBadge } from "../status-badge";
import { DescriptionCell } from "./description-cell";
import { LatestCell } from "./latest-cell";
import { PostingCell } from "./posting-cell";

/** One application. A click anywhere on the row, or Enter while it has focus, opens it. */
export function ApplicationRow({ app, cvName, today }: { app: Application; cvName?: string; today: string }) {
  const router = useRouter();
  const href = `/job-search/applications/${app.id}`;
  const silence = silenceOf(app, today);

  const open = (e: MouseEvent<HTMLTableRowElement>) => {
    // Links in the row do their own thing, and selecting text shouldn't leave the page.
    if ((e.target as Element).closest("a, button") || window.getSelection()?.toString()) return;
    if (e.metaKey || e.ctrlKey) window.open(href, "_blank");
    else router.push(href);
  };
  const onKey = (e: KeyboardEvent<HTMLTableRowElement>) => {
    if (e.key === "Enter" && e.target === e.currentTarget) router.push(href);
  };

  return (
    <tr
      tabIndex={0}
      onClick={open}
      onKeyDown={onKey}
      className="cursor-pointer border-t align-middle transition-colors outline-none hover:bg-secondary focus-visible:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {/* Drafts get an orange edge; an inset shadow keeps the columns aligned with other rows. */}
      <td
        className={`py-3 pr-4 pl-card ${app.isDraft ? "shadow-[inset_3px_0_0_var(--color-attention)]" : ""}`}
      >
        <span className="type-body-strong">{app.company}</span>
      </td>
      <td className="max-w-70 px-4 py-3">
        <DescriptionCell app={app} />
      </td>
      <td className="max-w-50 px-4 py-3">
        <PostingCell app={app} />
      </td>
      <td className="max-w-50 px-4 py-3 text-muted-foreground">{cvName ?? "–"}</td>
      <td className="type-num px-4 py-3 whitespace-nowrap">{formatDate(app.appliedOn, today)}</td>
      <td className="max-w-70 px-4 py-3">
        <LatestCell app={app} today={today} />
      </td>
      <td className="py-3 pr-card pl-4">
        <div className="flex flex-wrap gap-1.5">
          <StatusBadge status={statusOf(app)} />
          {silence ? <SilenceBadge silence={silence} /> : null}
        </div>
      </td>
    </tr>
  );
}
