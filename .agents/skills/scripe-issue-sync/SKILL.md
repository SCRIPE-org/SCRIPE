---
name: scripe-issue-sync
description: Discovery-first issue tracker lifecycle synchronization skill for Jira (Atlassian MCP and twg CLI), Linear MCP, and GitHub Issues. Synchronizes parent tasks and sub-tasks in real time with code state, links PRs/branches/commits, posts evidence comments, and enforces a strict hard stop at Code Review before Done.
metadata:
  version: "1.0.0"
  domain: "Delivery, Governance & Tracker Sync"
  author: "SCRIPE Engineering"
---

# SCRIPE Discovery-First Issue Tracker Lifecycle Sync (`scripe-issue-sync`)

> **DISCOVER BOARD & WORKFLOW FIRST. SYNC PARENT + SUB-TASK TOGETHER. HARD STOP AT CODE REVIEW BEFORE DONE.**  
> Keeps Jira, Linear, and GitHub issues 100% synchronized with live code, branches, micro-commits, and Pull Requests using full MCP and `twg` CLI capabilities.

---

## 1. Step 0 — Mandatory Live Discovery First (Zero Hardcoding)

Never guess board names, status names, transition IDs, or transition screen fields. Always query the live workspace first:

- **Jira via `twg` CLI (Preferred when installed) or Atlassian MCP:**
  ```powershell
  twg jira space list -o json
  twg jira board query -o json
  twg jira workitem get <KEY> -o json
  twg jira workitem transitions query --id <KEY> -o json
  ```
  *(Or Atlassian MCP: `getAccessibleAtlassianResources` → `getJiraIssue` → `getTransitionsForJiraIssue`.)*
- **Linear via `linear_linear` MCP:**
  - `list_teams` → `list_issue_statuses` → `get_issue` (inspect `parent` and `children`/sub-issues).
- **GitHub Issues via `github-mcp-server` or `gh` CLI:**
  - `issue_read` / `gh issue view <num> --json state,labels,title,body`.

---

## 2. Live Code-to-Tracker Lifecycle Mapping

Map real development state to the board's exact discovered workflow transitions:

| Code / PR Lifecycle State | Target Jira Status (`SCRIPE Dev`) | Target Linear / GitHub Equivalent | Required Tracker Actions |
|---|---|---|---|
| **Work picked up / Branch created** | `In Progress` *(step via `Ready for Sprint` first if workflow is strict)* | `In Progress` / `in-progress` | Transition issue (+ promote Parent if Parent is in `Backlog`/`Ready for Sprint`) |
| **PR opened (awaiting human review)** | **`Code Review`** *(HARD STOP)* | **`In Review`** / label `in-review` | Transition to Review, link PR + branch + commit, post Evidence Comment |
| **CodeRabbit / Reviewer requests changes** | `In Progress` *(via `Changes Requested`)* | `In Progress` | Transition back with Review Tier / Reason if screen fields exist; post triage note |
| **Remediation commits pushed & threads replied** | **`Code Review`** *(re-submit)* | **`In Review`** | Re-transition to Review + update Evidence Comment with new HEAD SHA |
| **Human approves / merges + QA signs off** | `Ready for QA` → `Done` *(HUMAN ONLY)* | `Done` *(HUMAN ONLY)* | **NEVER triggered autonomously by AI while PR is open** |

**IRON HARD STOP BEFORE `Done`:** When execution concludes at an open Pull Request awaiting human/founder review, the issue MUST stop at **`Code Review`** (or **`In Review`**). AI agents are strictly forbidden from transitioning issues to `Done`, `Closed`, `Completed`, or `Resolved` unless the PR is merged AND the user explicitly authorizes marking Done.

---

## 3. Synchronized Parent + Sub-Task State Law

Never leave a Parent Task/Story out of sync with its Sub-tasks:

1. **Starting a Sub-task:**
   - Move Sub-task to `In Progress`.
   - Check `parent.fields.status.name`: if Parent is `Backlog`, `To Do`, or `Ready for Sprint`, promote Parent to `In Progress`.
2. **Opening a PR for a Sub-task:**
   - Move Sub-task to **`Code Review`** (`In Review`).
   - Query ALL sibling subtasks under Parent (`twg jira workitem query --jql "parent = <PARENT_KEY>" -o json` or `getJiraIssue` on Parent).
   - **Promote Parent to `Code Review` ONLY when 100% of sibling subtasks are in `Code Review` (or `Ready for QA`/`Done`).**
   - If any sibling subtask is still `Backlog` / `Ready for Sprint` / `In Progress`, keep Parent in **`In Progress`** and add a concise progress comment listing which subtasks are in `Code Review` vs remaining.
3. **Changes Requested on Any Sub-task:**
   - Move that Sub-task back to `In Progress`; if Parent had reached `Code Review`, move Parent back to `In Progress` so board status never lies.

Full truth table: [references/parent-subtask-sync-matrix.md](references/parent-subtask-sync-matrix.md).

---

## 4. Full-Capability Artifact Linking & Evidence Comments

Whenever a branch, micro-commit stack, or PR exists, wire full native traceability:

1. **Jira (`twg` CLI + Atlassian MCP):**
   - Link PR: `twg jira workitem link pr --id <KEY> --target "<PR_URL>" --title "<REPO>#<NUM>: <PR_TITLE>"`
   - Link Branch: `twg jira workitem link branch --id <KEY> --target "<PR_OR_BRANCH_URL>" --title "<BRANCH_NAME>"`
   - Link Commit (HEAD): `twg jira workitem link commit --id <KEY> --target "<COMMIT_URL>" --title "<SHA9>: <HEADLINE>"`
   - Cross-issue links: `createIssueLink` / `twg jira workitem link workitem` (e.g., `Blocks`, `Relates`) when Order-0 prerequisites exist.
   - Post structured Evidence Comment using [templates/tracker-pr-evidence-comment.md](templates/tracker-pr-evidence-comment.md).
2. **Linear (`linear_linear` MCP):**
   - `create_attachment` (PR URL), `save_issue` (update state), `save_comment` (Evidence Comment).

Playbooks: [references/jira-mcp-and-twg-playbook.md](references/jira-mcp-and-twg-playbook.md) and [references/linear-and-github-adapters.md](references/linear-and-github-adapters.md).

---

## 5. Mandatory Transition Safety Gate

Before executing ANY issue status transition, validate the transition with the bundled safety script:

```powershell
python .agents/skills/scripe-issue-sync/scripts/check_tracker_transition_safety.py `
  --target-status "Code Review" `
  --pr-state open `
  --is-parent false
```

For parent promotions:
```powershell
python .agents/skills/scripe-issue-sync/scripts/check_tracker_transition_safety.py `
  --target-status "Code Review" `
  --pr-state open `
  --is-parent true `
  --all-siblings-in-review true
```
