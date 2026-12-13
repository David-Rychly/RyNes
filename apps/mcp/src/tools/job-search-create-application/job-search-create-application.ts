import type { McpServer } from "@modelcontextprotocol/server";
import { Application, type ApplicationInput } from "@repo/shared/job-search";
import { env } from "../../env";
import { sendJson } from "../../http";
import { toCoverLetter } from "./cover-letter";
import { Input } from "./input";

export function registerCreateApplication(server: McpServer) {
  server.registerTool(
    "job_search_create_application",
    {
      description:
        "Creates a job application in the user's job search. For a job the user hasn't applied to yet, keep " +
        "isDraft true and leave events empty (the API refuses steps on a draft). For one already sent (an " +
        "import), set isDraft false, appliedOn and the steps since. Each call creates a new application, so " +
        "check with job_search_list_applications first that it isn't saved already.",
      inputSchema: Input,
      annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
    },
    async ({ postingHtml, coverLetters, ...fields }) => {
      // Typed as the contract, so the compiler checks what's sent (sendJson takes any body).
      const input: ApplicationInput = {
        ...fields,
        posting: postingHtml,
        coverLetter: toCoverLetter(coverLetters),
        cvId: null,
      };
      const saved = await sendJson("POST", "/api/job-search/applications", input, Application);
      return { content: [{ type: "text", text: confirmation(saved) }] };
    },
  );
}

/** "Saved draft: Seznam.cz · Senior frontend developer. <link>", from what the API stored. */
function confirmation(saved: Application): string {
  const what = [saved.company, saved.description].filter(Boolean).join(" · ");
  const link = `${env().webUrl}/job-search/applications/${saved.id}`;
  return `Saved ${saved.isDraft ? "draft" : "application"}: ${what}. ${link}`;
}
