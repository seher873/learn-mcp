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

describe("greet", () => {
  it("returns each caller's own name under 20 concurrent calls", async () => {
    const names = Array.from({ length: 20 }, (_, i) => `user-${i}`);
    const clients = await Promise.all(names.map(() => connectClient()));

    try {
      const results = await Promise.all(
        names.map((name, i) =>
          clients[i].callTool({ name: "greet", arguments: { name } }),
        ),
      );

      results.forEach((result, i) => {
        const first = result.content?.[0];
        const text = first && first.type === "text" ? first.text : "";
        expect(text).toBe(`Hello, ${names[i]}!`);
      });
    } finally {
      await Promise.all(clients.map((client) => client.close()));
    }
  });
});
