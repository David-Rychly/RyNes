import type { McpServer } from "@modelcontextprotocol/server";
import { ApplicationList, Status, statusOf, type Application } from "@repo/shared/job-search";
import { z } from "zod";
import { getJson } from "../http";

const Input = z.object({
  query: z
    .string()
    .trim()
    .optional()
    .describe(
      "Text to find in the company, description or link. Use one short piece, such as the company name.",
    ),
  status: Status.optional().describe("Only applications with this status."),
});

export function registerListApplications(server: McpServer) {
  server.registerTool(
    "job_search_list_applications",
    {
      description:
        "Lists the user's job applications, newest first, one line each: day, company, description, status, " +
        "link, id. Use it to check whether a job is already saved before creating one, or to answer questions " +
        "about applications. A draft is a job the user hasn't applied to yet.",
      inputSchema: Input,
      annotations: { readOnlyHint: true },
    },
    async ({ query, status }) => {
      const all = await getJson("/api/job-search/applications", ApplicationList);
      const found = all.filter(
        (app) => matches(app, query) && (!status || statusOf(app) === status),
      );
      return { content: [{ type: "text", text: toText(found, all.length) }] };
    },
  );
}

function matches(app: Application, query = ""): boolean {
  const text = [app.company, app.description, app.link].join(" ").toLowerCase();
  return text.includes(query.toLowerCase());
}

/** Says so in words when there's nothing to show, so an empty list doesn't look like a failure. */
function toText(found: Application[], total: number): string {
  if (total === 0) return "No applications saved yet.";
  if (found.length === 0) return `None of the ${total} saved applications match.`;
  return [`${found.length} of ${total} applications:`, ...found.map(toLine)].join("\n");
}

function toLine(app: Application): string {
  return [app.appliedOn, app.company, app.description, statusOf(app), app.link, `id ${app.id}`]
    .filter(Boolean)
    .join(" · ");
}
