# Linear & GitHub Issue Adapters

## 1. Linear MCP Adapter (`linear_linear`)

1. **Discover Workspace & States First:**
   - `list_teams` → locate exact `teamId`.
   - `list_issue_statuses` (with `teamId`) → map live workflow states (`Backlog`, `Todo`, `In Progress`, `In Review`, `Done`, `Canceled`) and their exact `id`s.
   - `get_issue` (issue ID/key) → inspect `state`, `parent`, and `children` (sub-issues).
2. **State Transitions:**
   - Start work → `save_issue` (`state: "<In Progress status id/name>"`); promote Parent if Parent is still `Backlog`/`Todo`.
   - PR opened → `save_issue` (`state: "<In Review status id/name>"`) — **HARD STOP BEFORE `Done`**.
   - Parent promotion → only set Parent to `In Review` when all sibling sub-issues have reached `In Review` or `Done`.
3. **Artifact Linking & Evidence:**
   - `create_attachment` → attach GitHub PR URL with descriptive title (`SCRIPE-Frontend#200: ...`).
   - `save_comment` → post structured PR Evidence Comment (HEAD SHA, verification summary, sibling stack, awaiting review notice).

---

## 2. GitHub Issues & Sub-Issues Adapter (`github-mcp-server` / `gh`)

1. **Discover Issue & Labels:**
   - `issue_read` or `gh issue view <num> --repo SCRIPE-org/<Repo> --json state,labels,title,body`.
2. **State & Label Sync:**
   - GitHub Issues only have `open` / `closed` native states: **NEVER `close` an issue when opening a PR** (closing happens automatically on merge via `Closes #N` or human review!).
   - Use workflow labels if present in the repo (`in-progress`, `in-review`, `changes-requested`, `ready-for-qa`), and update `sub_issue_write` links cleanly.
   - Post an Evidence Comment linking the PR, HEAD SHA, and test verification summary.
