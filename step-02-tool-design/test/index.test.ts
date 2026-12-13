import { describe, expect, it } from "vitest";
import { Client, InMemoryTransport } from "@modelcontextprotocol/client";
import { createServer } from "../src/index";

// Connect a fresh client to a fresh server over an in-memory transport, the
// same way a real client would connect to /mcp, but without the network.
async function connectClient(): Promise<Client> {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();

  const server = createServer();
  await server.connect(serverTransport);

  const client = new Client({ name: "test-client", version: "1.0.0" });
  await client.connect(clientTransport);

  return client;
}

describe("notes tools", () => {
  it("creates, lists, reads and deletes a note", async () => {
    const client = await connectClient();

    try {
      const created = await client.callTool({
        name: "create_note",
        arguments: {
          title: "Karachi Foods",
          body: "Wants a price list on Friday",
        },
      });
      const note = (
        created.structuredContent as {
          note: { id: string; title: string };
        }
      ).note;
      expect(note.id).toBeTruthy();
      expect(note.title).toBe("Karachi Foods");

      const listed = await client.callTool({
        name: "list_notes",
        arguments: {},
      });
      const notes = (
        listed.structuredContent as { notes: { id: string }[] }
      ).notes;
      expect(notes).toHaveLength(1);
      expect(notes[0].id).toBe(note.id);

      const got = await client.callTool({
        name: "get_note",
        arguments: { id: note.id },
      });
      const fetched = (got.structuredContent as { note: { body: string } }).note;
      expect(fetched.body).toBe("Wants a price list on Friday");

      const deleted = await client.callTool({
        name: "delete_note",
        arguments: { id: note.id },
      });
      expect(
        (deleted.structuredContent as { deleted: boolean }).deleted,
      ).toBe(true);

      const missing = await client.callTool({
        name: "get_note",
        arguments: { id: note.id },
      });
      expect(missing.isError).toBe(true);
    } finally {
      await client.close();
    }
  });

  it("returns a recoverable error for an unknown note", async () => {
    const client = await connectClient();

    try {
      const result = await client.callTool({
        name: "get_note",
        arguments: { id: "no-such-note" },
      });

      expect(result.isError).toBe(true);
      const text =
        result.content?.[0]?.type === "text" ? result.content[0].text : "";
      expect(text).toContain("list_notes");
    } finally {
      await client.close();
    }
  });
});
