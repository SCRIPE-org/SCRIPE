# CRM Start Gate — evidence-based decision

## Split the decisions (do not flatten into "CRM Ready")

**G0 — CRM discovery/UI design:** GO now, with Odoo findings treated as reference and without assumptions of contract completeness.

**G1 — CRM code work against isolated mocks/interfaces:** CONDITIONAL GO for safe, independent CRM UX/domain scaffolding, if CRM owner respects Party contract uncertainties, does not write Party tables, and does not claim integration success. Do not begin external consumption of unverified PartyPicker result shape.

**G2 — CRM integrated backend/frontend workflow:** NO-GO until minimum CT gates below pass.

**G3 — Production/pilot release:** NO-GO until provider migration, security, concurrency, runtime/rollback/telemetry evidence and separate release quality gates.

## Minimum CT evidence for G2
- CT-01: Person typed create, Unicode, stable retry, single canonical Party root + subtype, quota correctness — live persisted smoke + focused concurrency tests.
- CT-02: Org typed create, required LegalName, stable retry, durable receipt schema deployed in **isolated test DB** first, replay/conflict test; deployment gate not presumed.
- CT-03: All reachable new Contacts create routes typed, generic root-only compatibility path controlled and documented; no newly created incomplete identity.
- CT-04: Picker searches names through canonical typed lookup, returns valid party ID, handles both types and permissions; no unsupported preview fields, no raw DB GUID.
- CT-05: ContactPoint secondary write success/failure represented truthfully, recovery on same Party ID; representative link only if typed Party-owned contract persists and authorizes correctly or explicitly deferred.
- CT-06: Tenant isolation, FLS, permissions, feature and quota tests, including unauthorized search and cross-tenant read.
- CT-07: Screens are actually rendered for list/cards/profile/picker/EN/AR/mobile/error states; screenshots correctly labeled and verified.
- CT-08: Real SCRIPE FE → real backend → persisted **isolated** database smoke with visible API trace; no pre-existing/prod DB. Approve environment/commands separately.
- CT-09: Stable cross-module Party reference semantics (encrypted transport token vs persisted domain reference), typed contract version pinned, consuming module no duplicate Party tables.

Phone/email search: high product value for lead ingestion, but not safe to ship until FLS-aware semantics, normalization, and permissions are agreed; no automatic merges. CRM lead/opportunity can start name-based lookup with an explicitly visible limitation if business accepts the risk, otherwise treat exact contact-channel lookup as its own prerequisite. The owner/product decision, not the presence of Odoo, determines this gate.

## Test-environment approval request TEMPLATE (do NOT execute automatically)
Request authorization for **ephemeral test DB only**. Name provider (e.g., PostgreSQL), compose/docker image, isolated credentials, temporary volumes, migration command, seed fixture contents, teardown command and safeguards that prevent connection to existing databases. Then run create, search, role, reply/conflict, and partial-save flows while capturing HTTP traces. SQL Server and Oracle parity can be separate provider gates depending on actual target release.

## Required reports
Both agents should update mutually consistent CT-01..09 table with PASS / CONDITIONAL / BLOCKED and precise evidence. One truthful GO/NO-GO issued only after independent comparison of source/tests/browser artifacts.
