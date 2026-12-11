https://learn-mcp-step-01.seher873.workers.dev/mcp

# Step 01 — Hello World MCP Server

A minimal remote MCP server on Cloudflare Workers. It speaks Streamable HTTP at `/mcp` and exposes two tools:

- `greet(name)` — returns `Hello, <name>!`
- `get_time(timezone?)` — returns the current time (UTC by default)

## Run locally

```bash
npm install
npm run dev
```

Local MCP endpoint: `http://localhost:8787/mcp`

## Test

```bash
npm test          # Vitest: 20 concurrent greet calls against a fresh McpServer
npm run typecheck
```

## Deploy

```bash
npm run deploy
```

- Worker: `learn-mcp-step-01`
- Live MCP URL: `https://learn-mcp-step-01.seher873.workers.dev/mcp`

## Connect from clients

**Claude (claude.ai or Claude Desktop)**

Settings → Connectors → Add custom connector

- Name: `Learn MCP Step 01`
- URL: `https://learn-mcp-step-01.seher873.workers.dev/mcp`
- Authentication: None

Test prompt: "Use the greet tool to greet Ada."

**ChatGPT**

Settings → Plugins (custom MCP server) → Add

- Name: `Learn MCP Step 01`
- URL: `https://learn-mcp-step-01.seher873.workers.dev/mcp`
- Authentication: None

Test prompt: "Use the greet tool to greet Ada."

## Notes

- No auth in this step; auth arrives in step 04.
- The server is stateless: one `createMcpHandler` at module level, a fresh `McpServer` per request.
- Verified in both Claude and ChatGPT.
