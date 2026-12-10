import type { McpServer } from "@modelcontextprotocol/server";

/** A tool that does nothing but answer, to check the server is wired up. */
export function registerPing(server: McpServer) {
  server.registerTool(
    "ping",
    {
      description: "Checks that the rynes server is running. Answers pong.",
    },
    async () => ({ content: [{ type: "text", text: "pong" }] }),
  );
}
