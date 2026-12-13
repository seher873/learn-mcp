# Tool design: bad vs good

The deployed server registers the good tools (`list_notes`, `get_note`,
`create_note`, `delete_note`) from `src/index.ts`. `src/bad-tools.ts` holds a
deliberately bad version of the same idea for comparison. It is not imported by
the deployed server.

| | Bad: `notes` | Good: `create_note` (and friends) |
| --- | --- | --- |
| Name | `notes` — read, create or delete? | `create_note` — one clear action |
| Description | none | says when to use it ("when the user wants to save information for later") |
| Input schema | one optional `data` string, no limits | required `title` (1–200) and `body` (1–10000), each described |
| Output | echoes the raw input | `structuredContent.note` plus a short text summary |
| Errors | nothing useful | `isError` with "call list_notes to see the available ids" |
| Annotations | none | `readOnlyHint` / `destructiveHint` so hosts can ask before deleting |

## Why the good version is called correctly more often

1. **The name and description are the prompt.** The model only sees the name,
   description and schema. `notes` could mean list, read, create or delete, so
   the model guesses. `create_note` plus a description removes the guess.
2. **A tight schema stops bad calls early.** Required fields and length limits
   make an invalid call fail with a clear message instead of storing half a note.
3. **Structured output lets the model chain calls.** After `create_note` the
   model gets the new id in `structuredContent`, so it can call `get_note` or
   `delete_note` with the right value.
4. **Recoverable errors keep the conversation going.** "Call list_notes to see
   the available ids" tells the model what to do next; a thrown error just ends
   the turn.
5. **Annotations let the host protect the user.** `destructiveHint` on
   `delete_note` lets Claude and ChatGPT ask before a permanent delete; the bad
   tool gives them no signal.
