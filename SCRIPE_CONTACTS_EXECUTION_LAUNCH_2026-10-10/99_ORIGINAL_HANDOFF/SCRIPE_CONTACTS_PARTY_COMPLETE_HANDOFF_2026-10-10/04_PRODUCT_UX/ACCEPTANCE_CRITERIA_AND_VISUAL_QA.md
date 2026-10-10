# Contacts / Party acceptance and visual QA

## Party P1 gates (no consumer changes)

- Root-only create cannot be invoked from supported Party frontend creation workflows; external caller usage inventoried, legacy route retained until approved retirement.
- Person and Org typed create show correct legal/full name fields; exact Unicode entered full name preserved, no guessed name split.
- Person per-intent Idempotency-Key survives retry, double click, timeout; Organization UI cannot claim durable idempotency until backend supports it and tests prove it.
- Secondary contacts represent partial success explicitly with retry on same Party; no phantom duplicate create.
- Tenant authorization + both root/subtype create permissions + feature/quota gates actually enforced, including disabled/limit error states.
- FLS successful HTTP response test for restricted/unrestricted Person detail; current 404 test is not proof.
- Quota concurrent last-slot loser yields controlled 422 and no double commit; unrelated EF exception not swallowed.
- Root deleted => subtype invisible through child read/list; restored => visible; direct subtype deletion rules reviewed; no unexpected cascade purge.
- Real local API+DB smoke/e2e for chosen isolated provider(s) and distinct permission users; mocked Playwright separately.

## Contacts UX gates

- Visual comparisons against actual uploaded design reference screenshots, per page: states at 1280-1440 desktop, tablet, 390 mobile, EN, AR RTL, reduced content/overflow, actions/modal states.
- Directory: exact name/phone/email search evidence once backend supports, paged/sort determinism, filters server-consistent, keep ID encrypted.
- Create: required fields match contract; representative link existing logic never manufactures duplicate Person; cancellation leaves no partially posted Party before submit.
- Person/Org 360: verified statuses require evidence; DOB and IDs protected; no fake KPIs; name identity hierarchy correct.
- Contacts: primary semantics, verification status, partial write, error feedback.
- Accessibility: dialog focus trap, table semantics, keyboard sort and choose, screen reader controls, valid Arabic labels.
- Performance and security: authorized search results, predictable pagination, no tenant bleed, no PII logs/telemetry, data-minimized previews.
- Rename: Contacts is only a user label unless approved. No breaking URLs, grants, feature flags or quotas.

## Screenshots that must be *uploaded* for actual human verification

Antigravity self-reports these files on Windows, but originals are **not** inside this handoff:
`01-party-directory.png`, `02-create-person.png`, `03-create-organization.png`, `04-person-overview.png`, `05-person-contacts.png`, `06-person-relationships.png`, `07-organization-overview.png`, `08-organization-representatives.png`, `09-party-directory-arabic-rtl.png`, `10-mobile-viewport.png`.

Request ZIP directly from the local agent and upload it. Compare with `08_VISUAL_REFERENCES/` concept images and the actual SCRIPE admin screenshot. Don't certify `Full Match` from prose alone.
