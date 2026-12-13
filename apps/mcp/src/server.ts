import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { registerPing } from "./tools/ping";
import { registerListApplications } from "./tools/job-search-list-applications";
import { registerCreateApplication } from "./tools/job-search-create-application";

serveStdio(() => {
  const server = new McpServer({ name: "rynes", version: "0.1.0" });

  registerPing(server);

  registerListApplications(server);
  registerCreateApplication(server);

  return server;
});
