# Step 00: Readiness Check — Notes

## Tool versions

- Node.js: v24.15.0
- npm: 11.10.1
- Git: 2.52.0.windows.1
- Wrangler: 4.172.0

## Seven checks

| Check | Passed? | What I read |
| --- | --- | --- |
| 1. Git and GitHub | Partial | Fork and clone done. Commit (`step-00: readiness check`), tag `step-00-done` and push done in GitHub Desktop after this file was written. |
| 2. The terminal | Yes | None needed (versions and the environment-variable test passed). |
| 3. Reading TypeScript | Yes | None needed (answered the three `checkStock` questions). |
| 4. HTTP, JSON and APIs | Yes | None needed (ran curl against the GitHub API; identified 200, content-type JSON, default_branch main, and 404 for a missing repo). |
| 5. SQL basics | Yes | None needed (predicted the join/WHERE/GROUP BY query result: Karachi Foods, sales 500). |
| 6. Keeping secrets safe | Yes | None needed (confirmed `.gitignore` ignores `.dev.vars`; NEON_URL local = `.dev.vars`, prod = `wrangler secret put`; leaked key → rotate first). |
| 7. Working with Claude in a Claude project | Partial | Claude project and instructions created, but the local folder could not be attached and the GitHub fork is not confirmed on this free setup (Code tab shows only file upload, no open-folder). Skill test not verified. |

## Gaps to close

- Check 1: finish commit, tag `step-00-done` and push in GitHub Desktop.
- Check 7: attach the local folder and confirm the fork on a setup that supports it, then run the `build-mcp-server` skill test; update this row.
