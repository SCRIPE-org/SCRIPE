# SCRIPE Contacts — Final QA Reconciliation, 2026-10-10

## Evidence reviewed

Uploaded Antigravity delivery: `CONTACTS_FRONTEND_IMPLEMENTATION_EVIDENCE.md`, `CONTACTS_API_ADOPTION_MATRIX.md`, `PARTY_WAVE1_ACTUAL_TEST_RESULTS.md`, `PARTY_WAVE1_REAL_CONTRACT_MATRIX.md`, `SCRIPE_SCREENSHOT_INDEX.md`, `FRONTEND_API_GAP_REQUESTS.md`, `SCRIPE_CONTACTS_UI_GAP_MATRIX.md`, `PARTY_PICKER_SELECTION_CONTRACT.md`, `CONTACTS_TO_CRM_READINESS.md`, `SCRIPE_ACTUAL_SCREENSHOTS.zip` (11 actual PNG files). Backend authority: `CONTACTS_BACKEND_CANONICAL_CONTRACTS.md` provided earlier.

The 11 screenshot archive assets have been inspected directly in this review. Local agent repository source was NOT available here, so commands and code claims remain agent-reported.

## Specific findings

1. Screenshots are now distinct and 1440×900/390×844, unlike prior mismatched archive. They show table, card, person/org profiles, picker, RTL, and recovery states. File hash uniqueness proves only files differ, not that a live backend ran or interactions succeeded.
2. Desktop directory and profiles have overwhelmingly light/near-white backgrounds, despite report claiming a Dark Graphite canvas `#0E1015`. Dark-mode screenshots/behavior not evidenced. Do not replace or damage the existing global theme: verify the chosen app theme and capture the approved dark experience.
3. User-facing branding incomplete: breadcrumb still says `Parties`; profile breadcrumbs use fixture-derived `Enc Person 1` / `Enc Org 1`, and table/profile visibly expose `enc-person-1`/`enc-org-1`. Avoid exposing opaque IDs as user-facing labels; the internal domain naming remains PartyKernel.
4. Directory placeholder promises search "by name, email, phone, or keyword" while authoritative typed lookup only searches permitted names. Change wording or implement approved secured contact-value search later.
5. Picker screenshot: query `Fatima` shows both Fatima and an unrelated organization as results. This may be mocked fixture behavior, NOT proven to be a backend search defect. Mock must implement realistic filter semantics and assert that only authorized matches appear.
6. Representatives pending state uses extremely low-contrast banner, button, and blank panel on light background; functionality is correctly disabled because no Representative contract exists. Improve readability or replace with concise, accessible roadmap info.
7. Frontend contract matrix lists lookup fields (`givenName`, `familyName`) not in backend's canonical lookup projection, and describes `/Parties/{id}/profile` as a rich server composite although backend authority defines a minimal, privacy-safe typed projection. Resolve documentation AND actual response mapper expectations by tracing code.
8. Profile screenshot shows minor status, contact channels, and org tax/registration fields; these are NOT supplied by the safe identity profile. Trace each field to its own authorized endpoint and FLS. Mocked fixtures do not prove runtime permissions.
9. ContactPoint recovery is separate from atomic Party create. A timeout or 500 does NOT prove no ContactPoint was persisted. Ensure retry first re-reads authorized contacts or uses a proven idempotent contract; avoid duplicate contact methods after uncertain outcomes.
10. CRM gate CT-02 cannot be full PASS while Organization receipt migrations are unapplied. CT-05 cannot be full PASS for linking Representatives when unsupported. CT-06/08/09 cannot be full runtime PASS without true authenticated API/tenant/database smoke. Legacy backend generic create still exists, unknown external callers remain; do not claim global typed identity invariant.
11. Existing Playwright suite explicitly uses `page.route()` mock interception; 11/11 tests demonstrate mock-mode UI behavior. Frontend typecheck, build, unit, and screenshot findings are reported by Antigravity, not independently re-run here.
12. Canonical `PartyId` encrypted string is a logical API reference, not a physical relational foreign key. Backend tokens aren't versioned and key rotation would invalidate references without a plan; decide durable CRM reference semantics before persisting them as long-lived identifiers.

## Release stance

- CRM product design and independently implementable UI: GO.
- CRM PartyPicker integration engineering: CONDITIONAL GO for development with contract tests, no production release assertions.
- Contacts "fully verified"/live integrated/production acceptance: NO GO pending truthful UX closure and isolated persisted smoke.
- Corporate affiliation and phone/email lookup: separately scoped product/architecture decisions, not fabricated as V1-ready.

Do not run migrations, seeders, database updates, or writes to existing environments absent explicit owner approval. Protected local worktrees remain uncommitted; no Git remotes or branch switching.
