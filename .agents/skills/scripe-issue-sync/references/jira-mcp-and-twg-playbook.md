# Jira MCP & `twg` CLI Playbook

## 1. Live-Discovered SCRIPE Reference Workflow *(Always Re-Verify Dynamically)*

Discovered live on `scripe.atlassian.net` (`cloudId: 74a16902-07a7-43df-89a6-23a9ecf27432`):
- **Space / Project:** `SCRIPE` (`id: 10099`, classic software)
- **Active Board:** `#100` — **`SCRIPE Dev`** (Scrum)
- **Issue Hierarchy:** `Epic` (L1) → `Task` / `Story` / `Bug` (L0) → `Sub-task` (L-1)
- **Strict Step-by-Step Workflow Transitions:**
  ```text
  Backlog ──► Ready for Sprint (or In Design ──► Design Review)
          ──► In Progress ──► Code Review  [HARD STOP FOR OPEN PR]
                                │   ▲
         (Changes Requested) ───┘   │ (Re-submit for Review)
                                ▼
                           Ready for QA ──► Done (HUMAN ONLY)
  ```
- **Transition Screen Fields Observed on `Changes Requested`:**
  - `customfield_10286`: `Review Tier (migrated)` (`Tier 1 — Routine`, `Tier 2 — Elevated`, `Tier 3 — Critical`)
  - `customfield_10288`: `MMC — Transition Reason` (textarea explaining why code returned to `In Progress`)

> **CRITICAL:** Always run `twg jira workitem transitions query --id <KEY> -o json` (or `getTransitionsForJiraIssue`) before calling `transition`, because Jira enforces strict step-by-step transitions and will reject skipping states (e.g., jumping straight from `Backlog` to `Code Review`).

---

## 2. Essential `twg` CLI Commands (Prefer Over Raw Guessing)

```powershell
# 1. Discover space, board, issue & parent/subtasks
twg jira space get SCRIPE -o json
twg jira board query -o json
twg jira workitem get SCRIPE-808 -o json
twg jira workitem query --jql "parent = SCRIPE-789 ORDER BY key ASC" --select "data.issues.key,data.issues.status.name,data.issues.summary" -o json

# 2. Discover valid transitions from current status
twg jira workitem transitions query --id SCRIPE-808 -o json

# 3. Transition issue (inspect --help first if screen fields are required)
twg jira workitem transition --id SCRIPE-808 --transition-id <ID> -o json

# 4. Attach typed remote artifact links (idempotent via --target)
twg jira workitem link pr --id SCRIPE-808 --target "https://github.com/SCRIPE-org/SCRIPE-Frontend/pull/200" --title "SCRIPE-Frontend#200: feat(query): implement unified 10-state query UI contract"
twg jira workitem link branch --id SCRIPE-808 --target "https://github.com/SCRIPE-org/SCRIPE-Frontend/tree/feat/SCRIPE-808-unified-query-state-contract" --title "feat/SCRIPE-808-unified-query-state-contract"
twg jira workitem link commit --id SCRIPE-808 --target "https://github.com/SCRIPE-org/SCRIPE-Frontend/commit/f70c64fe1" --title "f70c64fe1: test(query): verify custom isEmpty..."

# 5. Add structured PR evidence comment
twg jira workitem comment add --id SCRIPE-808 --body-file "<scratch/comment.md>"
```

---

## 3. Atlassian MCP Fallback / Equivalent Operations

When using `atlassian-mcp-server` tools directly:
1. `getAccessibleAtlassianResources` → cache `cloudId` for the session.
2. `getJiraIssue` (`issueIdOrKey`) → inspect `status.name`, `parent`, `subtasks`.
3. `getTransitionsForJiraIssue` (`issueIdOrKey`) → read exact transition IDs + screen fields.
4. `transitionJiraIssue` (`issueIdOrKey`, `transition.id`, `fields` if required) → move to `In Progress` or `Code Review` (NEVER `Done` on an open PR).
5. `addCommentToJiraIssue` → post structured Evidence Comment.
6. `createIssueLink` → link blocking/related Jira issues (e.g., `SCRIPE-808` relates to Order-0 unblock).
7. Always verify exact `twg` / MCP syntax via `twg help describe "..."` or tool schema if an optional flag errors; retry once cleanly.
