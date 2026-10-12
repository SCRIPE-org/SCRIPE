# Codex — Execute Authorized Local Database & API/Integration Closure

You are resuming your CURRENT local SCRIPE-Backend branch `codex/partykernel-p1-atomic-identity-2026-10-08`; keep all uncommitted changes. The owner **NOW AUTHORIZES LOCAL DEVELOPMENT DB MIGRATIONS, LOCAL SEEDING, AND MUTATING LOCAL TESTS** after the safety preflight below. This explicit new permission **supersedes the old 'NO DB CONNECTION/WRITE/SEED' restriction for a VERIFIED LOCAL, DEDICATED SCRIPE DEV DATABASE ONLY**. Everything else remains: no Git remotes, fetch/pull/push, commit, branch switch, stash/reset, touching shared/prod/staging databases, or editing unrelated module product code.

Read `00_READ_FIRST.md`, the current source and `SCRIPE-Backend/docs/CONTACTS_BACKEND_CANONICAL_CONTRACTS.md`, plus existing rules/ADRs. Do not stop at a plan: **perform** the authorized local test as soon as the target is safe.

### Step 0: Safe target attestation (MUST come before writes)
Find actual `.env.development` and determine how current backend reads it. Validate effective provider/hostname/instance/database (including overrides) and read-only query to confirm the dedicated target is local and empty. NEVER print a full connection string or secrets; only report provider, `local/loopback` classification, database name, empty/nonempty and table count. If `env.development` is missing/inactive, source points remote or shared, or you cannot verify local isolation, STOP DB writes and report blocker. For a pre-existing nonempty database, prefer a freshly named disposable local database; never drop it or reuse it without isolation. Check `PartyKernelModuleSeeder.SeedAsync` and startup auto-migrations for cascading effects before running.

### Step 1: Bootstrap genuine runtime
Using actual provider and architecture, apply the minimum consistent migrations required for API startup/auth, tenant/permissions/features/quotas, PartyKernel names/person receipts/organization receipts and lookups/relationships. Use sanctioned CLI where successful; if CLI fails, explicit EF/.NET invocation is acceptable, with exact run logs. Migrations must be in source; no ad-hoc schema edits or fake-only DB logic. Local test seeding is authorized; create two separate test tenants, identities with distinct permission bundles (full, limited, missing subtype, FLS-restricted), and independent quotas/feature states. Mask secrets, never seed real PII.

### Step 2: Real API against persisted local DB
Run API with the same backend configuration/provider. Test using real HTTP host, real auth/tenant resolution and persisted records (not mocked mediator) with data assertions:
- Person typed create, Unicode `FullName` preserved exactly, root+1 matching subtype, stable replay same key/payload, key changed payload -> 409, new key distinct intent.
- Organization typed create, legal/display distinctions, receipt transaction, stable replay and conflict -> 409 **only after migration is confirmed applied**; concurrent same-key and quota last-slot behavior.
- typed people/organization lookup name search: encrypted canonical Party IDs, paging, name-only, privacy projection; profile response requires matching subtype permission and respects FLS.
- Negative: tenant B cannot read/search/update/delete tenant A identities; missing tenant/feature/quota/role/subtype permissions; malformed IDs; soft delete/restore behavior where currently supported.
- Relationship boundary supports Guardian/EmergencyContact, tenant/source/target enforcement, rejects Representative invalid enum; only test approved semantics.
- ContactPoint saved in separate request, successful read after attach, explicit simulated outcome uncertainty; do not blindly repost on timeout. Determine whether safe re-read/dedup on retry exists and document.
- Legacy POST /api/v1/Parties still exists: document as open systemic invariant, don't break compatibility without approval.
- Encrypted ID persistence and rotation: determine whether CRM must persist a stable internal logical Party reference via governed API rather than irreversible unversioned ciphertext; propose nonbreaking handling, do not modify token scheme unilaterally.

### Step 3: Collaboration and coverage
Provide Antigravity with sanitized local API base URL, auth method/test identity provision method (secrets via local env only), test tenant/permission/entitlement configuration, migrations applied and a healthy smoke endpoint. Coordinate so UI test runs *after* your backend smoke, in the same verified environment, with predictable dedicated test data. Remain available to fix **Party-owned** runtime defects found during real UI flow. Run Party targeted suites plus API focused tests and solution build. Full suite as feasible; distinguish unrelated pre-existing failures. Only report other provider runtime (SQL Server/PostgreSQL/Oracle) as PASS if actually tested on its genuine DB, not via offline SQL/snapshot.

### Deliverables
`docs/CONTACTS_LOCAL_DB_PREFLIGHT_AND_MIGRATION_EVIDENCE.md`, `docs/CONTACTS_REAL_API_E2E_RESULTS.md`, `docs/CONTACTS_TO_FRONTEND_LOCAL_TEST_HANDOFF.md`, `docs/CONTACTS_REMAINING_GAPS_AND_CRM_GATE.md`. Include exact successful/failed assertions and sanitized logs, diff scope, current branch/HEAD, and no-secret policy. Do not claim 100% if CT-08 or provider runtime still fails.

**Start now, with preflight; execute permitted work until a real blocker, not another audit-only report.**
