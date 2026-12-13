import { createMcpHandler } from "agents/mcp/server";
import { McpServer } from "@modelcontextprotocol/server";
import { env } from "cloudflare:workers";
import { z } from "zod";

// Notes live in Workers KV under "note:<id>". KV is shared by every copy of the
// Worker, so a note created on one request is still there on the next one.
const NOTE_PREFIX = "note:";

const noteSchema = z.object({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  createdAt: z.string(),
});

const noteSummarySchema = noteSchema.pick({
  id: true,
  title: true,
  createdAt: true,
});

type Note = z.infer<typeof noteSchema>;

function noteKey(id: string): string {
  return `${NOTE_PREFIX}${id}`;
}

// Returns null when the note is missing or its stored value is not valid JSON,
// so callers can return a recoverable error instead of throwing.
async function readNote(id: string): Promise<Note | null> {
  const raw = await env.NOTES.get(noteKey(id));
  if (raw === null) return null;
  try {
    return noteSchema.parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

// Builds a fresh MCP server with the tools registered. The handler calls this
// once per request, so nothing about a request is shared between calls.
export function createServer(): McpServer {
  const server = new McpServer({
    name: "learn-mcp-step-02",
    version: "1.0.0",
  });

  server.registerTool(
    "list_notes",
    {
      title: "List notes",
      description:
        "List the notes saved in this workspace, newest first. Use this when the user asks what notes exist or wants an overview.",
      inputSchema: z.object({
        limit: z
          .number()
          .int()
          .min(1)
          .max(100)
          .optional()
          .describe("Maximum number of notes to return. Defaults to 20."),
      }),
      outputSchema: z.object({ notes: z.array(noteSummarySchema) }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ limit }) => {
      const max = limit ?? 20;
      const listed = await env.NOTES.list({ prefix: NOTE_PREFIX });

      const notes = await Promise.all(
        listed.keys.map(async (key) => {
          const note = await readNote(key.name.slice(NOTE_PREFIX.length));
          return note
            ? { id: note.id, title: note.title, createdAt: note.createdAt }
            : null;
        }),
      );

      const items = notes
        .filter((note): note is z.infer<typeof noteSummarySchema> => note !== null)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, max);

      const text =
        items.length === 0
          ? "No notes yet."
          : items.map((note) => `- ${note.title} (${note.id})`).join("\n");

      return {
        content: [{ type: "text", text }],
        structuredContent: { notes: items },
      };
    },
  );

  server.registerTool(
    "get_note",
    {
      title: "Get a note",
      description:
        "Read one note in full by its id. Use this after list_notes when the user asks for the details of a specific note.",
      inputSchema: z.object({
        id: z
          .string()
          .min(1)
          .max(200)
          .describe("The note id returned by list_notes or create_note."),
      }),
      outputSchema: z.object({ note: noteSchema }),
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async ({ id }) => {
      const note = await readNote(id);
      if (note === null) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `No note found with id "${id}". Call list_notes to see the available ids.`,
            },
          ],
        };
      }

      return {
        content: [{ type: "text", text: `# ${note.title}\n\n${note.body}` }],
        structuredContent: { note },
      };
    },
  );

  server.registerTool(
    "create_note",
    {
      title: "Create a note",
      description:
        "Create a new note with a title and body. Use this when the user wants to save information for later.",
      inputSchema: z.object({
        title: z
          .string()
          .min(1)
          .max(200)
          .describe("A short title for the note."),
        body: z.string().min(1).max(10000).describe("The note body."),
      }),
      outputSchema: z.object({ note: noteSchema }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: false,
      },
    },
    async ({ title, body }) => {
      const id = crypto.randomUUID();
      const note: Note = {
        id,
        title,
        body,
        createdAt: new Date().toISOString(),
      };
      await env.NOTES.put(noteKey(id), JSON.stringify(note));

      return {
        content: [{ type: "text", text: `Created note "${title}" (${id}).` }],
        structuredContent: { note },
      };
    },
  );

  server.registerTool(
    "delete_note",
    {
      title: "Delete a note",
      description:
        "Delete a note permanently by its id. Use this only when the user explicitly asks to delete a note.",
      inputSchema: z.object({
        id: z
          .string()
          .min(1)
          .max(200)
          .describe("The note id to delete, from list_notes."),
      }),
      outputSchema: z.object({ id: z.string(), deleted: z.boolean() }),
      annotations: {
        readOnlyHint: false,
        destructiveHint: true,
        idempotentHint: true,
        openWorldHint: false,
      },
    },
    async ({ id }) => {
      const existing = await readNote(id);
      if (existing === null) {
        return {
          isError: true,
          content: [
            {
              type: "text",
              text: `No note found with id "${id}", so nothing was deleted. Call list_notes to see the available ids.`,
            },
          ],
        };
      }

      await env.NOTES.delete(noteKey(id));

      return {
        content: [
          { type: "text", text: `Deleted note "${existing.title}" (${id}).` },
        ],
        structuredContent: { id, deleted: true },
      };
    },
  );

  return server;
}

// Created once per Worker isolate; the factory above runs once per request.
const handler = createMcpHandler(createServer, { route: "/mcp" });

export default {
  fetch: handler,
};
