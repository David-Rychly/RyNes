import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { registerPing } from "./tools/ping";

serveStdio(() => {
  const server = new McpServer({ name: "rynes", version: "0.1.0" });

  registerPing(server);

  return server;
});
