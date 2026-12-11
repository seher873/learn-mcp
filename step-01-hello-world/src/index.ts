import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

// Builds a fresh MCP server with the tools registered. The handler calls this
// once per request, so nothing about a request is shared between calls.
export function createServer(): McpServer {
    const server = new McpServer({
      name: "learn-mcp-step-01",
      version: "1.0.0",
    });

    server.registerTool(
      "greet",
      {
        title: "Greet",
        description: "Return a friendly greeting for the given name.",
        inputSchema: z.object({
          name: z
            .string()
            .min(1)
            .max(100)
            .describe("The name of the person to greet."),
        }),
        outputSchema: z.object({ greeting: z.string() }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ name }) => {
        const greeting = `Hello, ${name}!`;
        return {
          content: [{ type: "text", text: greeting }],
          structuredContent: { greeting },
        };
      },
    );

    server.registerTool(
      "get_time",
      {
        title: "Get current time",
        description:
          "Return the current date and time in an IANA timezone. Defaults to UTC when no timezone is given.",
        inputSchema: z.object({
          timezone: z
            .string()
            .min(1)
            .max(100)
            .optional()
            .describe(
              'IANA timezone name, for example "Asia/Karachi" or "America/New_York". Defaults to UTC.',
            ),
        }),
        outputSchema: z.object({ timezone: z.string(), time: z.string() }),
        annotations: { readOnlyHint: true, openWorldHint: false },
      },
      async ({ timezone }) => {
        const tz = timezone ?? "UTC";
        try {
          const time = new Intl.DateTimeFormat("en-US", {
            dateStyle: "full",
            timeStyle: "long",
            timeZone: tz,
          }).format(new Date());
          return {
            content: [{ type: "text", text: time }],
            structuredContent: { timezone: tz, time },
          };
        } catch {
          return {
            isError: true,
            content: [
              {
                type: "text",
                text: `Unknown timezone "${tz}". Use an IANA name such as "Asia/Karachi".`,
              },
            ],
          };
        }
      },
    );

    return server;
}

// Created once per Worker isolate; the factory above runs once per request.
const handler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  fetch: handler,
};
