https://learn-mcp-step-02.seher873.workers.dev/mcp

# Step 02: Designing Good Tools

## What I built

- A notes toolset over Workers KV (binding `NOTES`):
  - `list_notes` — newest first, optional `limit` (1–100)
  - `get_note` — full note by id
  - `create_note` — title (1–200) and body (1–10000)
  - `delete_note` — permanent delete by id
- Each tool returns `structuredContent` plus a short text summary.
- Annotations: `readOnlyHint` on the read tools, `destructiveHint` on
  `delete_note`.
- A missing note returns a recoverable `isError` message that points at
  `list_notes`.
- `TOOL-DESIGN.md` compares the bad example (`src/bad-tools.ts`, not deployed)
  with the good tools.

## Test prompts

1. "Save a note: called Ali at Karachi Foods, wants a price list on Friday." →
   `create_note`
2. "What notes do I have?" → `list_notes`
3. "Show me the full Karachi Foods note." → `get_note`
4. "Add a note: Metro Traders asked about a bulk discount." → `create_note`
5. "Delete the Metro Traders note, we settled it." → `delete_note`

## Results

- Claude: (add what happened)
- ChatGPT: (add what happened)

## Notes

- Workers KV is eventually consistent (up to a minute), which is fine for notes.
- Business data moves to Neon in step 5.
