# Contacts Architecture Closure — Execution Plan

## Scope and guardrails

- Work only in the existing local `SCRIPE-Backend` worktree and root `reports/Contacts_Architecture_Closure` evidence folder.
- Preserve every pre-existing root/backend modification. No fetch, pull, push, commit, branch change, stash, reset, clean, or frontend write.
- Use current source and active repository rules as authority. ContactPoint identity remains a PartyKernel concern; do not create CRM behavior or change provider schemas unless evidence proves it is necessary.
- The backend worktree started at `codex/partykernel-p1-atomic-identity-2026-10-08`, HEAD `0ea3dc0a22797933695b0610e82642788c1adc68`. This is a baseline observation, not a target to reset to.

## Tasks

1. **Rule and tool baseline (in progress):** record current root/backend Git state, applicable rules, SCRIPE CLI path/help, runtime target, and exact pre-existing diffs. Read the architecture pack's ID and CLI protocols and current consumer contract.
2. **Source-grounded ID/API inventory (read-only first):** classify root/entity IDs, subtype/FK IDs, response IDs, relationship endpoint IDs, and any independent string business identifiers. Trace ContactPoint HTTP create/update/read through Application, Domain, repository, UoW, EF mapping, and the real frontend consumer. Confirm auth/PBAC/FLS/tenant/filter/feature/quota boundaries.
3. **ContactPoint boundary correction:** implement only after Task 2 confirms the supported wire contract and legacy consumer impact. Decrypt/validate using the established ID service at the API boundary; keep internal command/entity FK typed as `Guid`; return only encrypted canonical IDs. Preserve the current application behavior and compatibility supported by actual consumers.
4. **Bounded adjacent P0/P1 closures:** fix only directly related, source-proven PartyKernel violations found in the inventory. Keep each implementation slice disjoint from Task 3 or coordinate ownership in the ledger. Defer broad refactors and report unrelated consumers as owner follow-up.
5. **Behavioral evidence:** add focused regression coverage for encrypted Party ID binding, malformed/foreign/deleted/unauthorized behavior, and successful ContactPoint phone/email create/read. Run authenticated HTTP + PostgreSQL against explicitly verified RUN2, verify persisted rows, preserve create/retry truthfulness, and run targeted regressions/build through supported CLI before documented fallback.
6. **Independent review and handoff:** after each implementation slice run a scoped review; finish with a broad review. Write the compliance matrix, ContactPoint contract, runtime evidence, and frontend handoff under `reports/Contacts_Architecture_Closure/`. Record PASS/FAIL/BLOCKED/NOT RUN honestly and leave all changes local/uncommitted.

## Pre-flight conflict scan and rulings

| Task/interface overlap | Conflict checked | Finding / ruling |
|---|---|---|
| Task 2 vs Task 3: API ID adapter | ContactPoint's DTO is Guid-typed; nearby Party requests also carry Party FKs | Keep Task 3 read-only until ContactPoint contract and consumer inventory are proven. Task 3 cannot edit ContactPoint files. If other APIs are proven P1, assign those files separately and reuse the exact established ID service contract. |
| Task 3 vs Task 5: public contracts and tests | Boundary types affect HTTP schemas and test payloads | Task 5 owns separate test files and may not redefine DTO/controller behavior. Any contract change requires explicit evidence, backward-compatibility decision, and paired tests. |
| Task 5 vs Task 6: runtime evidence | API/database verification can generate persistent data/logs | Run only against verified RUN2; synthetic ContactPoints are allowed by the requested test. Never seed/reset/migrate or point at SCRIPE_SHARED. Sanitized evidence only. |
| Pack ID protocol vs current DTO type | The protocol requires transport token vs internal GUID classification | Ruling: `ContactPoint.PartyId` is an internal `Guid` FK; HTTP `PartyId` must bind an encrypted token and be converted once at the approved API boundary. The command/domain/infrastructure keep GUIDs. Assess old raw-Guid consumer use before deciding a compatibility adapter. |
| Root docs vs current target framework | Root AGENTS/CODEX mention .NET 9; current source may differ | Ruling: use checked-out project target framework and current compiled source; record the stale-doc discrepancy, do not retarget the solution. |
| Subagent skill vs user Git/worktree constraints | SDD normally prefers an isolated worktree and its template mentions commits | Ruling: the current backend is a non-main feature branch with 91 pre-existing dirty/untracked entries and explicit user preservation/no-commit rules. Continue in this existing worktree, scope agent access to read-only until assignment, and never commit. |

## Current task state (updated 2026-10-12)

- Task 1: complete. Current rules, CLI syntax, source contracts, and missing execution-pack files are recorded in `BACKEND_RULE_COMPLIANCE_MATRIX.md`.
- Task 2: implemented. ContactPoint request Party IDs are encrypted tokens, detail/list Party IDs are encrypted, and durable same-key receipts are tenant-scoped and unique. Focused ContactPoint app tests (38) and HTTP middleware tests (3) passed before adjacent ID-response hardening.
- Task 3: implemented for directly related Party FK contracts. Raw-GUID fallback was removed from PartyPeople, PartyOrganizations, PartyRoles, and MergeCandidates; detail DTOs now map Party FK IDs through the secure ID mapper. New tests were added and compiled. Test execution after these final changes remains blocked by VSTest testhost connection failure in the normal sandbox.
- Task 4: authenticated PostgreSQL API create/replay/read passed against local RUN2 for a one-token Arabic Person, Phone, and Email. Raw ContactPoint Party GUID rejected; foreign Party profile returns 404. Tenant B ContactPoint detail received 403 due missing permission, so an authorized cross-tenant 404 probe remains open. The independent direct `psql` count helper was not run after the automatic approval service rejected a repeat elevated invocation.
- Task 5: provider migrations generated and additive PostgreSQL migration applied to RUN2. EF snapshot checks passed for PostgreSQL, SQL Server, and Oracle. SQL Server/Oracle runtime migration checks remain not run.
- Task 6: compliance matrix, canonical ID contract, runtime evidence, and frontend handoff are present in this directory. Final verification and caller cutover remain open; this task does not claim full PartyKernel completion.
- Task 7: ContactPoint update FLS default-value bypass closed by applying blanket-write enforcement to the full-replacement PUT command. Restricted `Type=Email` and `IsPrimary=false` are covered; focused tests passed 6/6 and scoped review approved.
- Task 8: ContactPoint list/detail now hide children of soft-deleted Parties without mutating child rows; Party deletion invalidates `ContactPoints:` cache. SQLite relational coverage proves hidden list/detail, tenant isolation, and retained child. Full PartyKernel tests passed 356/356 before the subsequent read-only-query refinement.
- Task 9: ContactPoint detail now uses a dedicated `AsNoTracking` repository method while tracked lookup remains for mutation handlers. Focused unit/SQLite tests passed 4/4; scoped review approved. Latest isolated solution build passed with 0 errors and 6 pre-existing Integrations migration-name warnings. A new full PartyKernel rerun aborted on testhost IPC after 90 seconds; see the compliance matrix.

## Local runtime data note

The initial Windows PowerShell harness encoded two synthetic Arabic Person submissions as question marks before its assertion stopped. Those two test identities remain in disposable RUN2; no deletion or cleanup was performed. The corrected UTF-8 run passed and subsequent retries use stable idempotency keys.

## Verification continuation (2026-10-12)

- Current Debug solution build through `scripe build backend`: PASS, 0 warnings/errors.
- Current PartyKernel architecture audit: PASS, 98/100, 0 critical, 0 warnings, 14 documentation-only informational findings.
- Focused PartyKernel tenant/FLS tests: PASS, 44/44; full PartyKernel application suite: PASS, 363/363 when run outside the restricted sandbox. Sandboxed VSTest testhost timed out after 90 seconds.
- Ordinary-output Release build hit API DLL locks from `.NET Host` PID 20276; the process was left untouched. A serial isolated-output full solution Release build then passed with 0 errors and 6 pre-existing Integrations CS8981 warnings.
- Runtime acceptance remains blocked on the local PostgreSQL 18 service being started by a Windows session with service-manager permission. This continuation observed no listener on 5432/55432 and no API listener on 5179/5180. Do not treat earlier RUN2 HTTP evidence as a fresh runtime rerun.
- The environment still denies fresh backend Git status/diff reads through the nested module gitdir; no reset, clean, stash, switch, commit, push, or PR was attempted.

## Linked Party reference IDs (2026-10-12)

- The follow-up source audit classified `LinkedAdminId` and `LinkedUserId` as external Identity references, not PartyKernel-owned business identifiers: they are GUID foreign references stored by Party and validated through tenant-scoped `IAdminReader` / `IUserReader` adapters.
- Their HTTP create/update fields now accept opaque encrypted tokens only; malformed or raw GUID tokens return the standard invalid-ID 404 path. Party list/detail fields are encrypted by the registered `SecureIdMapper`; commands, domain properties, persistence, and cross-module readers remain `Guid?`.
- `scripe build backend` compiled the changed API, PartyKernel mapping, and both test projects with 0 warnings/errors. `PartyLinkedIdTransportTests` and `PartyMappingRuleTests` are compiled but not executed after this change. A later optional test-run request was not executed because the automatic approval service returned 429; do not bypass that gate.
- Frontend source has string fields on the Party entity only; no usages of the linked references were found. Any external API consumer that sends raw GUIDs or reads raw linked IDs must migrate to encrypted tokens; inventory outside this workspace is unknown.
- PostgreSQL startup detail: stale `postmaster.pid` points to PID 39868/5432 in the expected data directory, with no matching process; the log records interruption and automatic recovery beginning. No files were changed or removed.
