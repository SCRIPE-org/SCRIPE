# Antigravity — Last-Mile UI + Authorized Real Local Browser E2E

Continue CURRENT SCRIPE-Frontend `feat/party-enterprise-directory` worktree; preserve all dirty work and code architecture. Read `00_READ_FIRST.md` and the previous `SCRIPE_CONTACTS_FINAL_GATE_2026-10-10/01_ANTIGRAVITY_LAST_MILE_PROMPT.md` if available. Read current backend `docs/CONTACTS_BACKEND_CANONICAL_CONTRACTS.md`. The owner has NOW authorized the verified local dev DB for genuine end-to-end testing; this **supersedes former 'NO DB WRITE' restriction on only the explicitly verified local dedicated test database**, not elsewhere.

### Phase A — independent corrections now
No new Odoo discovery. Finish UI truthfulness and polish immediately: Dark Graphite + Lime proof through actual current tokens/theme selection; don't overwrite global app theme; Contacts not Parties on user-visible surfaces; names instead of raw encrypted IDs; no email/phone search promise until backend implements it; reliable name-only people/org filters and permission/FLS error states; accessible pending Representatives banner, no unsupported writes; honest ContactPoint uncertain-result handling; exact typed lookup/create payloads, stable per-intent keys, correct PagedResult mapping and safe `PartySelectionResult`. Ensure current rendered screens are meaningful, real contrast, accessible EN/AR RTL and 390px. Apply approved project layering; do not edit backend, CRM, Venue or HRMS code.

### Phase B — real integrated browser smoke AFTER Codex green
Coordinate with Codex. Get its sanitized local API URL and explicit proof local DB is isolated and migrated. Use actual auth + tenant and entitlement config; use a dedicated account whose test permissions are created by backend, not Playwright fake tokens or request spoofing. Playwright suite **must not intercept/mock Party HTTP requests** in REAL track. Keep existing mocked suite separately labeled `MOCKED`. Run actual browser UI → real API → persisted local DB:
1. English & Arabic Directory List and Cards; filter/pagination and accurate search placeholder;
2. Person/Org typed create, stable ID, navigation and reload preserved;
3. Find Existing/Create New in picker, select canonical Party ID, type restriction, no unrelated search result, keyboard/ARIA;
4. Authorized contact method attach and reload, optional controlled failure recovery without duplicate identity or duplicated contact;
5. Verify 403/404/FLS, disabled features, quota and role-limited views using true test users;
6. Mobile 390px/tablet/desktop, RTL, focus, contrast and current approved Dark Graphite appearance. True screenshots must contain actual correct screen content; unique image hashes alone aren't visual acceptance.
7. Read-only Representatives pending state until a persisted company affiliation contract is deliberately approved. Do NOT mark representatives as implemented.

If any live failure: distinguish backend bug vs frontend bug with request traces. Fix only frontend-owned bug. Pass backend-owned evidence to Codex without modifying backend. Never expose JWT, secrets, personal data, or full connection strings in logs/screenshots. Do not seed/migrate/alter the database yourself; Codex owns that and user authorization is narrowly scoped to coordinated local tests.

### Completion and truthful verdict
Produce `reports/CONTACTS_REAL_BROWSER_E2E_EVIDENCE.md`, `reports/CONTACTS_VISUAL_UX_FINAL_QA.md`, `reports/CONTACTS_CRM_READINESS_REEVALUATED.md`, plus real screenshots and sanitized failures. Show API and DB linkage evidence (record can be re-read from a fresh browser session and backend verifies persistence), authenticated tenant A/B separation and screenshots, test command outputs and env classification. Label `MOCKED` vs `REAL LOCAL API+DB` separately. Report CT-01..CT-09, distinguishing core CRM lead/opportunity contact linking (may be CONDITIONAL) from CRM billing/quotes, contact-value search and rep affiliations (still unsupported). Don't claim full CRM integration or 100% if blocked.

**Begin Phase A now. Start Phase B when Codex gives a safe ready local target.**
