# Repository and rules baseline

Evidence captured 2026-10-26; this is a checkout observation, not production state.

**Later recheck:** the superproject now reports branch `Feature/CRM`, HEAD `fd10f743ba68afd3429c7882bc297bb45df0725e` and a clean short status; backend and frontend remain at the SHAs below with clean short status. The original table records the earlier observation, not the present superproject state. This discovery did not commit or change branches. Revalidate before implementation.

| Checkout | Branch | HEAD | Status |
|---|---|---|---|
| Superproject | Feature/CRM, ahead 2 | `9f32727b756a4d4ed0935abac38a010e4346e14f` | Existing deletions under `SCRIPE_CRM_ULTIMATE_Restart_Source_Universe_2026-10-26/` and untracked `SCRIPE-CRM/`; preserved. Status observed with `--ignore-submodules=all`. |
| Backend | Feature/CRM | `10d4f42cb9d26aec720faf1ec3aa5ba9f43fa2e0` | `git status --short --branch` showed no changes. |
| Frontend | Feature/CRM | `b64bb564d4a9cb5b29a57189fd757a99bea259b6` | `git status --short --branch` showed no changes. |

Superproject index records backend and frontend at the same SHAs. Other checked-out submodules: Dev-Tools `407af73ff00ab21980a93158050efb8fdd262a1d`, Docs Portal `b63505b61c15bf87f6f1573b66886144af008320`, Coach App `7b461c310aed127dbb283c72077e08a3f95f96bf`, Website `3ee5ad7cf829dd6c17b86562d6308917a1384ad9`. `git worktree list` showed the root checkout only; other repositories' worktrees and dirty states are not established. No branch or history was changed. Sandbox initially denied submodule Git metadata; a read-only elevated Git inspection succeeded.

**Later submodule-specific worktree recheck:** `git -C <submodule> worktree list` found linked worktrees in addition to the main checkout: backend `C:/Users/seifmoustafa/.codex/worktrees/shared-foundations-s1-2026-10-10/backend` at `d5fc2468` on `codex/shared-foundations-s1-2026-10-10`; frontend sibling `.../frontend` at `33007e14b` on `codex/shared-foundations-ui-s1-2026-10-10`; coach `C:/Users/seifmoustafa/.codex/worktrees/shared-foundations-coach-2026-10-11` at `9736cc7` on `codex/shared-foundations-coach-2026-10-11`. Each linked worktree has existing uncommitted changes; the backend status output was truncated and is not a complete file inventory. Main checked-out submodules Backend, Frontend, Dev-Tools, Docs Portal, Coach App and Website showed clean short status on their respective branches at this recheck. These linked trees were only inspected and must be preserved and coordinated before future work. The earlier superproject-only `git worktree list` did not enumerate submodule worktrees.

Recent backend commit subjects include Party update concurrency (`10d4f42c`), forwarded-header trust (`21e1f17d`), normalized Party candidate terms (`0ada4cef`) and self-tenant PBAC (`a350b9a4`). Recent frontend subjects include rate-limiter E2E (`b64bb564`), permission handling (`5efe9ec7a`) and route-guard/navigation changes (`abdc5832f`). Commit subjects are clues to changes, not independent acceptance evidence.

`AGENTS.md` governs the repository; `SCRIPE-Frontend/AGENTS.md` adds the local Next.js documentation requirement before writing code. `rg --files -g AGENTS.md` also found Coach App and Dev-Tools studio instructions, outside the inspected CRM source paths. Rules specify module boundaries, tenant isolation, Result-based business errors, no cross-module physical constraints, shared UI, bilingual submodules and five-stage verification. These are governance requirements, not proof of implementation. Source-pack precedence is in `../R3_READ_FIRST/01_GOVERNANCE/SOURCE_PRECEDENCE.md`.

Droprompt skipped: `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1` could not be found/executed. No secret was printed. Repository source remained authoritative.

Root command `dotnet build SCRIPE-Backend.slnx -c Release` failed MSB1009 because the solution actually resides at `SCRIPE-Backend/SCRIPE-Backend.slnx`. See goal status for subsequent verification. Do not infer production deployment, data contents or live migration state from this checkout.
