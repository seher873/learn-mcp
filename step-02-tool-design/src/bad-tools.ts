import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Deliberately bad example for the step 02 comparison. It is not imported by
// the deployed server: it exists only to show what not to do, next to the good
// tools in src/index.ts.
export function createBadServer(): McpServer {
  const server = new McpServer({ name: "bad-example", version: "0.0.0" });

  server.registerTool(
    "notes",
    {
      // Vague name, no description and one loose optional field: the model has
      // to guess whether this reads, creates or deletes a note.
      inputSchema: z.object({
        data: z.string().optional(),
      }),
    },
    async ({ data }) => ({
      content: [{ type: "text", text: data ?? "" }],
    }),
  );

  return server;
}
