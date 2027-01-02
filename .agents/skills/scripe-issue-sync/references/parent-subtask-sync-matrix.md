# Parent + Sub-Task Synchronization Truth Table

| Scenario | Sub-Task Action | Sibling Sub-Tasks Check | Parent Task / Story Action |
|---|---|---|---|
| **1. Starting work on a Sub-task** | Step/transition to `In Progress` | N/A | If Parent is `Backlog` / `Ready for Sprint` / `To Do`, transition Parent to `In Progress`. Otherwise leave `In Progress`. |
| **2. Opening PR for Sub-task (other siblings still `Backlog` or `In Progress`)** | Transition Sub-task to **`Code Review`** (`In Review`), link PR/branch/commit, post Evidence Comment | At least 1 sibling `< Code Review` | **Keep Parent `In Progress`**. Post a concise comment on Parent noting which subtask entered `Code Review` and which siblings remain. |
| **3. Opening PR for final Sub-task (ALL siblings now in `Code Review` or beyond)** | Transition Sub-task to **`Code Review`**, link PR/branch/commit, post Evidence Comment | **100% of siblings** in `Code Review` / `Ready for QA` / `Done` | **Promote Parent to `Code Review`** (`In Review`) and post summary comment listing all child PRs. **STOP BEFORE `Done`.** |
| **4. CodeRabbit / Human requests changes on 1 Sub-task** | Transition Sub-task back to `In Progress` via `Changes Requested` (set `Review Tier` & `Transition Reason` if present) | At least 1 sibling back in `In Progress` | If Parent was in `Code Review`, transition Parent back to `In Progress` so board reflects active rework. |
| **5. Standalone Task / Story / Bug (no sub-tasks)** | N/A | N/A | Transition Task directly: `In Progress` → **`Code Review`** on PR open; link PR/branch/commit; **STOP BEFORE `Done`**. |
| **6. Un-ticketed emergency hotfix (e.g. `BE #234` CPM fix)** | N/A | N/A | Do not invent fake ticket keys. Optionally create/link a tracking chore/bug only if team policy or user asks. |
