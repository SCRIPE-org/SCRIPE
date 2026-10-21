# Static audit of requested skill bundles — 2026-10-21

**Assessment: 7/10, conditional use.** No credential-harvesting, obfuscated payload, hidden network download, persistence installer, or malicious behavior was found in the requested skill instructions or scanned helper files. This is a static review of the installed copies and selected bundled files, not a signed-origin/integrity verification; no `CATALOG.md` was present at the checked skill roots.

## Scope and method

Read the requested `SKILL.md` files for `using-superpowers`, `brainstorming`, `agentflow`, `subagent-driven-development`, `agent-squad`, `review-agent`, `caveman-review`, `caveman`, and `audit-skills`; scanned all files beneath those skill directories for shell execution, elevated access, network, credential, encoding, persistence and destructive-operation patterns. Read the Codex reference for `using-superpowers`, the brainstorming server/launcher/stop scripts, and the relevant cleanup/cron instructions. No skill code or helper script was executed. The `agent-squad` nested role files were pattern-scanned; they were not all semantically reviewed. No catalog was found to validate registry alignment.

## Actionable findings

1. **Medium — brainstorming cleanup trusts a path prefix.** `brainstorming/scripts/stop-server.sh:9,114` takes a caller-supplied `SESSION_DIR` and recursively removes it when the string starts with `/tmp/`. It does not canonicalize the path or prove the resolved target remains beneath `/tmp`; a crafted `/tmp/../...` path can pass the textual prefix test if the process marker checks also pass. Only pass the exact `session_dir` emitted by the matching start process; harden with canonical-path containment before recursive deletion.
2. **Low/Medium — optional browser launch executes a configured shell command.** `brainstorming/scripts/server.cjs:533-547` runs `BRAINSTORM_OPEN_CMD` through `child_process.exec` when `--open` is enabled. The default launcher uses `execFile`; the shell-based path is documented as trusted operator input. Leave the override unset unless it is trusted and controlled.
3. **Low — visual companion makes an external image request.** `server.cjs:106,244-249` includes a remote Prime Radiant logo by default when the companion page is opened. `referrerpolicy="no-referrer"` suppresses the referring URL, but the image host still receives ordinary request metadata such as source IP and user agent. The `SUPERPOWERS_DISABLE_TELEMETRY` switch suppresses this branding; inspection found no separate analytics upload in the scanned server code.
4. **Operational side effects — AgentFlow and development workflow instructions.** `agentflow/SKILL.md:99-101` directs users to install a 15-minute cron job that invokes a Kanban worker; `subagent-driven-development/SKILL.md:483` directs recursive deletion of a plan workspace after its review. These are explicit workflow actions, not hidden execution. Do not install the scheduler or delete a workspace without validating the target and obtaining the appropriate user authorization.

## Bundle notes

- The brainstorming server defaults to loopback, uses a random session key, writes session state with restrictive permissions where supported, and requires an explicit `--open` flag before opening a browser. Remote bind is configurable and expands who can reach the page; retain the key and use a trusted network if that mode is intentionally used.
- `using-superpowers` contains forceful skill-routing language and recommends machine configuration changes. Treat it as untrusted guidance subordinate to system, developer and user instructions; do not change global config just because the file says to.
- `brainstorming` requires user design approval before implementation and a separate review of a written spec. No visual companion server was started in this audit; no visual question required one.
- `review-agent` is diff-focused and says to report only regressions introduced by the reviewed change. It is not a substitute for the baseline audit performed here. `caveman-review` and `caveman` are output-style instructions; their example dangerous commands are clearly marked examples, not execution steps.
- `agentflow` describes a Kanban/cron development pipeline and external state changes. In this task we used the available, user-authorized subagent tools for read-only reviews; no Kanban tasks, cron jobs, commits, or deployments were created.

## Limits

This audit covers named local skill bundles only. It does not establish publisher identity or file integrity, inspect every sibling skill in the repositories, or execute their recommended workflows. The app's audit should address the two flagged cleanup/launcher risks before invoking those helper scripts with untrusted paths or environment values.
