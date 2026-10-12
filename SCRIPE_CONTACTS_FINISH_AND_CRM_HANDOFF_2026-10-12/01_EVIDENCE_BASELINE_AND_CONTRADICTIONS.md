# Evidence baseline and outstanding conflicts

Source reviewed: uploaded `reports.zip` (73 Markdown documents, 167 PNGs, scripts and JSON; 2026-10-07 through 2026-10-12). Old reports disagree and are evidence only, NOT collectively a source of truth. No access to today's uncommitted Windows source in this chat.

## What is substantially delivered **according to the reports**
- PartyKernel: Party root, Person/Organization typed atomic creates, canonical FullName, distinct legal/display names, locked Type and subtype Party references; role/relationship/contact-point records; safe typed lookup, profile projection; tenant/PBAC/FLS/quota and encrypted transport IDs.
- Phone and Email: latest Codex `PartyKernel_ContactPoint_Complete_Goal_Report_2026-10-12.md` says real authenticated Postgres success, same-key replay, cross-tenant 404 and rejection of raw GUID for ContactPoint. This is **backend-only runtime evidence**, not proof every frontend path runs against its exact binary/database.
- Frontend: directory list/cards, quick preview, typed create dialogs, person/company profile tabs, Contacts naming, Arabic RTL, mobile, PartyPicker, contact recovery; Antigravity claims 11 unmocked Playwright journeys, 31 scoped tests and 2540 whole-frontend tests; screenshots show polished dark foundation.
- Migration status: PostgreSQL receipt migration tested in an isolated local E2E DB; SQL Server and Oracle generated snapshots/checks NOT equivalent to live provider parity.

## Concrete NOT-closed items
1. **Legacy generic POST `/api/v1/Parties` can still persist a root without typed subtype.** Backend's latest report still says route + caller/deprecation cutover open. Frontend reports claim caller cutover complete. Source scan and end-to-end tests must settle the contradiction. External consumers require compatibility plan; no reckless deletion.
2. **Final contract drift:** Some reports say Person `Idempotency-Key` required, newer Codex says optional. Some say raw GUID fallback accepted while final backend tests say rejected. ContactPoint key requirements and 201/200 replay also vary. Pin live controller/DTO/validator + fresh tests as sole contract before consumer updates.
3. **DB/host drift:** older RUN2 named `SCRIPE_PARTY_E2E_20261011_RUN2`; latest Codex accepted ContactPoint against `SCRIPE_PARTY_E2E_20261011`. Ports 5432/55432 and API 5179/5180 vary. All core E2E claims need an attested **single build hash, database, runtime version, tenant, test timestamp**.
4. **Frontend scope leakage:** one Antigravity report says it edited backend request/controller DTOs and executed DB-wide Arabic mojibake repairs. FE mandate was frontend-only. Identify actual file owners, code changes, SQL statements, review/security/rollback and affected data; do not assume a LIKE `%Ø%` scan establishes complete Unicode integrity.
5. **Dirty-worktree/integration risk:** latest backend described ~215 changed/untracked entries (accumulated history) and root + frontend feature branches. Need provenance/diff ownership, integration strategy and owner-approved merge plan before claiming ready to ship.
6. **Backend full solution tests had unrelated failures**; scope tests passed but do not call solution uniformly green. SQL Server/Oracle runtime NOT RUN. Plugin `plugin_installations` warning was present in historical runtime; confirm operational relevance without expanding Contacts scope.
7. **Party ID semantics:** encrypted API token is not necessarily the durable CRM physical FK, token key rotation/tenant binding unresolved; in-process Party GUIDs must remain internal; arbitrary business `string` IDs are not encrypted by their name alone; entity-lookup subtype row IDs are not canonical Party IDs. Resolve cross-module persistence contract before first CRM migration.
8. **Product completeness:** Odoo comparison and screenshots show only a selected subset. Name-only search; phone/email matching/dedup absent. Company representatives/affiliations unsupported (Guardian/EmergencyContact != representative). Structured addresses, tags, imports, activity/communication, richer filter/group, and hierarchy are either missing or deferred. MergeCandidate CRUD != actual safe merge. This is a deliberate scope decision, not "100% Contacts".
9. **Detailed auxiliary submodules** (Person, Org, Role, Relationship, ContactPoint, MergeCandidate) have CRUD surfaces and recently replaced manual ID fields; validate current user workflows and semantics, not component presence or a quick `arch-check` score alone.
10. **Security of evidence:** previously shared reports contained a third-party API key and synthetic passwords. Rotate leaked credentials; no secrets/tokens/connection strings in new Markdown, CLI logs, traffic reports, screenshots or commits. Do not use external AI briefing APIs without approved data-sharing scope.

## Source-evidence grading
E0 unknown; E1 present; E2 builds/static; E3 passing automated behavior; E4 real authenticated browser/API/database; E5 actual pilot/production. Each acceptance line must state its own highest observed level. SHA-256 unique screenshots prove files differ, not correct UX/business behavior.

## Priority
P0: tenant/auth/FLS leakage, unsafe ID/legacy writes, data corruption, broken cache, live integrity bugs.
P1: incomplete primary Contacts workflows, stable CRM Party references, deterministic create/retry, normalized safe candidate resolution if required by signed CRM P0 scope, unacceptable UX.
P2: specifically approved Contacts product parity.
P3+: optional map/hierarchy/power analytics etc, explicitly deferred only by product choice.
