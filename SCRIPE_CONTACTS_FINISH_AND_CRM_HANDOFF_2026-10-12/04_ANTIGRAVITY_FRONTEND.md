# ANTIGRAVITY — SINGLE EXECUTION ASSIGNMENT: FINISH Contacts C1 UX; DESIGN C2 AS A REAL PRODUCT

Continue the existing local frontend branch and implementation. **No more Odoo audit repetitions, no more screenshots as the main output, no broad reskin for its own sake.** Read `00`, `01`, `02`, `05`, `06` before work. This is a product shipping mission.

## Absolute ownership rules
Read current `AGENTS.md`, nested frontend architecture rules, design system and working component library; prefer real SCRIPE CLI check/build/test commands verified by help. Respect `View → ViewModel → Repository → Service → IApiService`; no direct component fetch, HTTP/DTO leaks, duplicated business logic, client decryption, magic raw GUID or authentication spoofing. Use existing `@core/ui`, design tokens, locale architecture, PBAC/FLS/feature gating.

**You own frontend only.** Do not change Backend, custom field seeders, SQL or `.env`/global platform config (earlier reports suggest an FE subagent crossed this boundary). If a backend issue appears, send a precise minimal defect/contract request to Codex. Keep all existing dirty local modifications; no Git remote/branch/reset/commit/PR operations without owner approval. Never print test credentials, tokens or private data.

## Phase F0 — ONE quick code-to-screen reconciliation
Inventory 7 PartyKernel frontend submodules and every routed user-facing surface; compare CURRENT implementation (not stale markdown) against single C1/C2 spec. Review 10 real workflows, Odoo references already archived, desktop/tablet/mobile and real RTL. Provide top P0/P1/P2 and immediately fix P0/P1 in scoped slices. A `100/100 arch-check` is not proof of accurate UX.

## Phase F1 — make Contacts genuinely usable (C1)
1. Contacts/جهات الاتصال must be the single clear product navigation. Separate technical PartyKernel IDs and labels from customer-facing UI. No routine copy/paste of raw/encrypted IDs, filler display `Enc Person`, fake totals, fake audit data or unsupported action buttons.
2. Directory List and Cards: productive information density and hierarchy, search limited to API-supported fields, filter and sort/pagination with correct actual behavior; responsive to 390px, tablet, desktop; reliable error/loading/empty/unauthorized states. Make actions keyboard-usable, not just pretty.
3. Person and Company profile: real canonical display/full/legal name and contacts; clean editable details; statuses, relationship/roles tabs from actual endpoints only; safe permissions/FLS; show genuine audit activity only when real data exists. Check direct URL, refresh, typing, create/rename/delete/undo where supported, and cache state.
4. Creation flows: typed Person and Organization, one logical idempotency key per intent+retry, validation, Unicode/Arabic, and optional linked contact methods; never silently lose values on partial save. On uncertain ContactPoint reply, read back/reconcile before retry with same key; do not duplicate Party.
5. Universal PartyPicker across allowed consumers: safe typed name lookups, canonical opaque encrypted Party ID, proper person/company type, aria combobox, debounce/race cancellation/keyboard/focus, two-tenant permission, inline create and selection; no subtype lookup primary-key confusion. Replace all raw-ID forms while maintaining correct per-subtype create/update semantics (don't allow creating an orphan typed subtype).
6. Fix presentation domain mapping: no missing `fullName` when structured names nullable, no fallback to showing Party tokens as names. Proven backend DTO mapping via service/repository; don't hydrate FLS-restricted fields through separate unauthorized requests.
7. Honest unsupported states for corporate representatives, address and merge execution until real backend contracts exist. Never masquerade Guardian as Representative. Surface valuable `Coming later` UX carefully rather than filling the workspace with disabled tabs.
8. No accessibility/RTL regressions: EN/AR translation parity, right-to-left focus/keyboard, sufficient contrast, readable status messages, mobile dialogs/tables, screen reader labels, `@core/ui` consistency.

## Phase F2 — make it Odoo-inspired, not an Odoo clone (C2 UX proposal)
Compare the actual user outcome (not skin) for: Company with associated people/representatives, contact methods and address purposes, effective search (future phone/email), advanced filters/group/favorites, classification tags, import/export, activity timeline, hierarchy. Publish a concise **feature decision matrix**: NOW before C2 vs CRM consumer-owned vs later. Fix the high-priority C2 UI slices **when approved backend is available**, not mocked demos. Avoid blocking CRM core on all future Odoo features.

## Real acceptance MUST match Codex environment
- Await Codex's pinned backend binary/API URL, local PostgreSQL DB and secure authenticated test fixture; confirm exact DB/port. Do not infer earlier RUN2 validity. Run dedicated no-mock Party/Auth Playwright real browser journeys with visual+network assertions, fresh timestamps and simple persisted readback.
- Coverage: Tenant A/B login; create Arabic one-word and multiword Person and Company; post-refresh persistence; Photo/Email? **Phone and Email** create/edit/read/refresh; safe retry + unexpected second-write failure; lookup+select; tenant cross-ID 404 with proper view permission; denied permission 403; FLS masking; quota 422; invalid ID 404; idempotency replay 201/200 + conflicts 409; deleted Party hidden; RTL and mobile; unauthorized state; role/relationship where current backend supports. Differentiate frontend test coverage from Codex-only assertions.
- Keep page screenshots for UX review but require trace/status/DB correlation for correctness. Do not log JWT, password, phone/email PII beyond synthetic test data. Do not describe screenshots as proof of DB state.
- Correct bugs discovered in FE only, rerun affected suites and architectural check. If missing backend, file precise contract request + implement independent frontend work. No repeated broad audit cycles.

## Produce only these closure artifacts
1. Scope/compliance matrix with exact source, user journey, status, rule, evidence, owner and release C1/C2.
2. `FRONTEND_C1_ACCEPTED` or `FRONTEND_C1_BLOCKED` with real browser/browser→API→DB evidence and visual review of all critical pages.
3. Human-centered C2 gap shortlist with concrete screen/workflow designs and test acceptance (not a generic Odoo screenshots dump).
4. Small clean diff manifest and ready-to-merge owner approval plan. Update the one canonical living doc/ledger, not a report forest.

**Finish actual implementation**, not just issue reports. C1 cannot be green if Phone/Email fail on a normal user path, if names are placeholders, if live party picker fails, or if current runtime/binary/DB mismatches. C2 is not green merely because C1 is green.
