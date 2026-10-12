# SCRIPE Contacts — Authorization & Execution Sequence

**Authorization date:** 2026-10-11 (Africa/Cairo)
**Owner permission:** User explicitly authorizes running migrations, local seeding/test data, and mutating end-to-end tests against a genuinely **local, empty, dedicated development database** whose connection string is present in local `.env.development` (verify actual file and effective runtime configuration). The user also authorizes provisioning a disposable local database if the existing target is inappropriate. **This authorization is NOT permission for shared, remote, staging, production or unrelated databases.**

## Decision
Run the shortest evidence-producing closure, not another audit:
1. Codex owns backend/database initialization and real API integration smoke on the approved **verified local target**. Retain its current working tree, no Git remotes/commit/branch switch.
2. Antigravity finishes last-mile visuals and client-side fixes without waiting. Once Codex publishes a healthy local API/DB and scoped test identity/tenant, Antigravity runs **real browser → real backend → persisted local DB** Contacts journeys. Do not fabricate auth data or silently bypass tenant/FLS permissions.
3. Both publish exact test evidence and environment classification; reviewer accepts or returns explicit failures. Work on the same local database sequentially unless test cases are isolated/serialized to prevent collisions.

## Preflight before ANY DB mutation
- Locate actual `.env.development` and resolve the effective backend provider/connection string, including overrides. **Never echo secrets, passwords or full connection strings** in chat, logs or artifacts.
- Verify actual resolved host/instance is truly loopback/local (no tunnel/remote proxy); database name belongs to SCRIPE development and is dedicated, and user observation 'empty, no tables' is confirmed with a read-only metadata query. If not certain, stop; do not guess.
- Existing nonempty DB? Do not drop, reset or overwrite it. Either provision a *new named disposable local database* or request approval for destructive action. Snapshot/backup if relevant. No `EnsureDeleted`, `drop database`, cross-module wipes, global truncate.
- Detect existing migrations, provider, auto-migration on startup/seeder side effects, and required dependency modules (Identity, Organization, Entitlements, PartyKernel). Plan smallest viable initial migration/seed sequence based on actual architecture. Use official project CLI when it works; if wrapper fails, use explicit equivalent .NET/EF commands, documenting failure and alternative.
- No hardcoded connection string or credentials, no .env secrets in new tracked files. Never use production authentication material. Test-only local accounts/tenants permitted.
- Generated migrations for all three providers are not proof all three run locally. Execute configured local provider and report other providers as NOT RUN until explicit provider instances exist.

## Scope boundaries and known issues
- Source of truth: `SCRIPE-Backend/docs/CONTACTS_BACKEND_CANONICAL_CONTRACTS.md` + current source. Person/Organization typed create, canonical encrypted Party ID, tenant/FLS/subtype permissions; Organization receipt migration unapplied before this test; generic legacy POST still available; only Guardian/EmergencyContact supported. Do not invent Representatives or phone/email search.
- Never treat an encrypted transport token as a physical cross-module FK without explicit architecture decision. Audit token lifetime and rotation hazard, propose minimal stable CRM reference contract separately.
- Don't casually retry failed ContactPoint POST after a timeout; confirm actual persisted state and permissions before recovery.
- Screenshots showing light theme cannot prove dark theme. Last-mile design review must verify actual current app theme states without overwriting global design tokens.
- Scope for this pass is Contacts and its dependencies for local tests. No feature expansion, no rebuilding Odoo clone, no CRM/Venue/HRMS product code changes.

## Evidence & completion
Required artifacts: (1) sanitized local target preflight (host classification, provider, DB name, initial table count, never secrets); (2) exact migrations applied, controlled seed accounts/roles/features/quotas (no passwords); (3) commands, tests, request/response assertion matrix and logs with secrets/PII redacted; (4) screenshots and Chromium video/trace as relevant labeled REAL-API or MOCK; (5) failed cases, fixes, retests; (6) CT-01..CT-09 outcomes split into CODE/LOCAL-RUNTIME/PROVIDER-PARITY/CRM-SPEC states; (7) final blocked vs ready verdict.
