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
| 7. Working with Claude in a Claude project | Partial | Claude project + "never commit/push" instructions created. Claude Free limitation: the local `learn-mcp` folder cannot be attached (no open-folder; only file upload) and the Code tab is disabled, so the project-folder, plan/approve and permissions parts cannot be done on this setup; the GitHub fork connection is not confirmed. Skill: `build-mcp-server` is bundled in `.claude/skills/` and was loaded and used in OpenCode (asked the deployment model -> answered "remote server over HTTP", no files edited). The same test inside Claude is NOT verified, because the skill is not added to the Claude account on Free. |

## Gaps to close

- Check 1: commit and push are done. Move `step-00-done` from `f011145` to the step-00 commit `acc1293`, and delete the extra `step-00-done-` tag (in GitHub Desktop, or with git once the CLI is authenticated).
- Check 7: on Claude Free the local folder cannot be attached and the Code tab is disabled, so the project-folder, plan/approve and permissions parts cannot be completed here. `build-mcp-server` is bundled in `.claude/skills/` and its use (deployment model -> remote server over HTTP) is verified in OpenCode; the same test inside Claude needs the skill added to the Claude account (or a Pro/Max setup with projects).
