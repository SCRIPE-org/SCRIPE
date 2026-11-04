# Source Evidence and Repository Baseline

**Evidence labels:** `VERIFIED_SOURCE` = inspected checked-out file; `VERIFIED_TEST` = test executed in this review; `MCP_VERIFIED` = live read through connected MCP; `PROPOSED` = planning recommendation; `UNKNOWN` / `NOT_VERIFIED` = evidence unavailable or not executed. No tests were executed.

## Repository state

| Item | Observed state |
|---|---|
| Root HEAD | `7e8a078afdf343fc641699aee254c122e0d27d19` (`VERIFIED_SOURCE`, `git rev-parse HEAD`) |
| Branch | `Feature/CRM`, tracking `origin/Feature/CRM`, ahead 3 commits (`VERIFIED_SOURCE`) |
| Worktrees | `git worktree list --porcelain` listed only `D:/01_PROJECTS/SCRIPE`, at the root HEAD |
| Root status | Existing modified/untracked Goal 01 documents and an untracked `SCRIPE_CRM_GOAL01_R1_Independent_Assessment_2026-10-27.md` were present. They were left untouched. `git status --ignore-submodules=all` was used. |
| Submodules | Root gitlinks: Backend `10d4f42cb9d26aec720faf1ec3aa5ba9f43fa2e0`; Coach App `7b461c310aed127dbb283c72077e08a3f95f96bf`; Dev Tools `407af73ff00ab21980a93158050efb8fdd262a1d`; Docs Portal `b63505b61c15bf87f6f1573b66886144af008320`; Frontend `b64bb564d4a9cb5b29a57189fd757a99bea259b6`. These are the root-pinned gitlink SHAs, not independently verified submodule HEADs. |
| Backend Git state | `NOT_VERIFIED`: Git status/submodule inspection failed because the environment denied access to `.git/modules/SCRIPE-Backend`. Read-only source files were present and inspected. No alternate/cached worktree was used. |

## Applicable rules consulted

- Root `AGENTS.md`: three-project module boundary; Result/CQRS; tenant filters; no cross-module physical FKs; provider portability; frontend MVVM/submodule and design-system rules; required verification commands.
- `.agents/rules/backend-architecture.md`, `api-conventions.md`, `domain-modeling-and-performance.md`, `security-and-infrastructure.md`, and `shared-foundations-generation.md`.
- `SCRIPE-Frontend/AGENTS.md` and `.agents/skills/scripe-frontend/SKILL.md`; frontend agent file points to version-specific Next.js docs for implementation work.
- Matching SCRIPE and senior architect/backend/frontend/security/QA skills were read. They guided review scope; no code was authored.

## CRM and Party source evidence

| Claim | Evidence and assessment |
|---|---|
| No CRM backend module is checked out | `Get-ChildItem SCRIPE-Backend/src/Modules -Directory` had no CRM/Crm result. `VERIFIED_SOURCE` for the visible checkout. |
| No CRM frontend module is checked out | `Get-ChildItem SCRIPE-Frontend/src/modules -Directory` had no `crm` result. `VERIFIED_SOURCE`. Existing UI rules require `src/modules/{module}/{sub-module}/`, View→ViewModel→Repository→Service→IApiService→HTTP, `@core/ui/*`, and EN/AR parity. |
| Current Party read contract | `SCRIPE-Backend/src/Modules/PartyKernel/PartyKernel.Infrastructure/CrossModule/PartyReader.cs:25-36` loads by Party ID, checks tenant, and returns `PartySummary(Id,TenantId,DisplayName)`. It is a bounded existence/summary contract; this code does not show purpose-scoped FLS. `ICrmPartyReadService` is only proposed in Argon docs. |
| Person atomicity | `PartyKernel.Application/Commands/CreatePersonCommandHandler.cs:91-129` adds Party, Person profile and optional receipt and saves through `SavePartyCreateChangesAsync`; handler docs/UnitOfWork describe one relational save transaction. Quota reservation/check and receipt retry are handled in the same flow. No ContactPoint creation is present in that handler. |
| Organization atomicity | `CreateOrganizationCommandHandler.cs:90-126` adds Party, Organization and optional receipt then calls the Party create save. No ContactPoint or PartyRelationship is created by this path. |
| ContactPoint path | `CreateContactPointCommandHandler.cs:40-114` is a separate command; it has its own optional receipt and `SaveChangesAsync`. This does not make ContactPoint creation atomic with person/org create. |
| Relationship path | `CreatePartyRelationshipCommandHandler.cs:37-97` validates both Party rows/tenant, adds relationship and calls `SaveChangesAsync`; no receipt/idempotency key appears in the handler. It is a separate commit. |
| Party/CRM dual commit | Current source contains no CRM facade. A Party commit followed by CRM commit can leave an unreferenced Party if the CRM write fails. That is a design failure path to address; not evidence of a current exploit. |

## Tenant, permission and FLS evidence

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:343-358,404-483` exposes `CurrentTenantId` and composes a tenant filter. Null/platform context sees only null-tenant rows; tenant context matches the tenant. Derived contexts must call `ApplyTenantFilters` where required.
- `BaseDbContext.cs:151` explicitly says global `IsDeleted` filters are not applied there. `Repository<T>` behavior and direct `DbSet` callers must be traced separately; a CRM query implemented directly against a DbSet cannot assume soft-delete safety from the base tenant filter alone.
- `Core.Application/Authorization/PermissionAuthorizationHandler.cs:55-88` short-circuits for `GetIsSystemProtectedAdminAsync`; normal grants are checked before PlatformOnly permission codes. `Identity.Infrastructure/Services/AdminSecurityService.cs:41,46` defines system-protected status with protected/super-admin/platform tenant conditions. This supports targeted regression testing, not a blanket vulnerability claim.
- Party user-facing field projection/authorization must use a separately designed CRM contract and PartyKernel’s permission/FLS policies. `IPartyReader` returning a display name is not proof of a general FLS projection.

## Entitlements evidence

- `Entitlements.Domain/Entities/PlatformLead.cs:22-127` contains a platform-level sales inquiry with CompanyName, ContactName, Email, Phone, edition/message, status/source/timestamps, encrypted converted-tenant reference, assignee, notes and discovery fields, plus ParentLeadId.
- `EntitlementsDbContext.cs:51-53` exposes `PlatformLeads`, `LeadActivities`, `LeadCommunicationLogs`; each has separate configurations/repositories. Migration planning must cover the related history and custom fields, not only the lead row.
- `Host/API/Controllers/Entitlements/LeadsController.cs:46-67` declares `/api/v{version}/leads`; endpoint around line 67 is public create. `:314-325` DELETE translates to status Closed with note “Deleted by admin.”; `:415-432` has an explicit close endpoint. `Host/API/Controllers/Auth/SelfServiceSignupController.cs:423-432` exposes anonymous `POST .../contact-sales`. Do not silently convert Closed to CRM Lost or delete history.
- `ConvertLeadToTenantCommandHandler.cs:106-191` provisions first, then mutates lead/activity and persists; catch path logs that tenant exists while lead status save failed and calls for manual reconciliation. Do not call it atomic.
- Frontend consumers exist under `SCRIPE-Frontend/src/modules/billing/entitlements/leads/` and its workspace route. Docs Portal source also describes the endpoints, but docs are not proof of runtime contract.

## RC2 and Argon evidence

- `R3_READ_FIRST/02_PRODUCT/RC2_SIX_DECISIONS_SIGNOFF.md:5-10`: all six founder selections are PENDING; additional detailed stage/close signoff is requested immediately below.
- `R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md:9-25`: authoritative D1–D6 option language and recommendations; recommendations are not approvals.
- Same file `:74-78`: five default active StageKeys and terminal Won/Lost outcomes; exact graph and stage requirements remain proposed pending decision 3.
- Same file `:105-111`: Lead may have optional Party/Account refs; Opportunity explicitly says optional LeadId/AccountId/PartyId; CRM-owned rows tenant-scoped.
- Same file `:114-133`: illustrative routes include `/opportunities/{id}/stage`, permission `crm.opportunities.stage`, expected version/target StageKey; Party read/search APIs are proposals pending contract freeze.
- `11_GOAL_01_ARGON_DISCOVERY/10_SOURCE_RECONCILIATION_ERRATA_AND_BLOCKERS.md:52` contradicts RC2 by stating every Opportunity requires CustomerPartyId. `:65,79,88` and the C1 document continue to call the six-stage/Figma-derived model and `crm:pipeline:override` the proposal.
- `GOAL01_R1_CORRECTION_REPORT.md:4` and latest external `implementation_plan.md` header/§3.4 say `2026-04-17`, although file timestamps and review context are 2026-10-27. The report §3.5 references nonexistent `R3_READ_FIRST/08_JIRA_EXECUTION_MAP/SPRINT_PLAN_PROPOSED.md`; current path is `R3_READ_FIRST/04_JIRA/SPRINT_PLAN_PROPOSED.md`.
- Latest `implementation_plan.md` at Argon’s reported path was readable at review time. It was last modified 2026-10-27 18:14 local, but its revision metadata says 2026-04-17 and it advertises `02_FIGMA_MCP_COMPLETE_DESIGN_AUDIT.md`; the checked-out folder contains `02_FIGMA_MCP_SCREEN_COMPONENT_INTERACTION_AUDIT.md`. This makes path and date claims stale, not proof that all linked artifacts are invalid.

## External evidence and commands

- **Figma — `MCP_VERIFIED`:** `get_metadata` succeeded for file `Rs52a0iYvSDRIXwFFxb8ug`, top-level pages and nodes `8:2` / `4:2`. Node `8:2` is named “Opportunities • Six-stage Kanban”; metadata contains Discovery, Qualified, Proposal, Negotiation, Verbal Commit and Closed Won columns. Figma is a visual/prototype source; it does not settle behavior over RC2.
- **Jira — `NOT_VERIFIED`:** `getAccessibleAtlassianResources` returned only cloud `03528c8b-cc52-497c-8822-1478f940f679`, URL `https://mmc-dev-team.atlassian.net`. Since the objective forbids querying another site, no Jira issue, board, sprint or release call was made. Local Jira CSV says `UNVERIFIED_AS_OF_2026-10-26`; local roadmap describes `SCRIPE-733A` as a proposed placeholder.
- **Build/tests/database — `NOT_RUN`:** No build, tests, database status, migration command or reset was executed. No build/test output is claimed.
- **Droprompt — skipped:** The mandated helper path was not a recognized command. No request was sent.
