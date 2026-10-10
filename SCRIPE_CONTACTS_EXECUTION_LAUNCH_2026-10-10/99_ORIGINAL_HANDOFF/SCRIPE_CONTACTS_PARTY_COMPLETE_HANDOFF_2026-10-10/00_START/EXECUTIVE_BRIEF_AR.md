# ملخص التسليم — SCRIPE Contacts / Party

## طلب صاحب المشروع الحالي

- نقل **كل سياق** Party إلى محادثة جديدة لكي يواصل المناقشة والتصميم والتنفيذ دون إعادة شرح قراراته.
- دراسة تغيير الاسم الظاهر من `Party` / `PartyKernel` إلى **Contacts** مثل Odoo، بل واحتمال تغيير اسم الموديول نفسه بعد دراسة آثار ذلك في الـBackend والـFrontend والـRoutes والـDB والـPermissions/Features/Quotas والـConsumers.
- استخدام Odoo Runbot العام مرجعًا للمقارنة، خصوصًا People/Company، Kanban/List، Contacts، Profile، وCRM الذي يربط الشخص الموجود أو يسمح بإنشاء جديد.
- بناء تجربة SCRIPE UI/UX أحسن من Odoo وفق لوجو SCRIPE والثيم الداكن graphite مع lime accent، مع احترام مكونات SCRIPE والـArchitecture الحالية.
- **هنا Party فقط**؛ المسار المنفصل Shared Enterprise Foundations يتولى idempotency/search عبر المنصة. لا نوقف Party بسببه ولا نعمل تكرار في Core.

## الوضع الحالي المثبت عبر التقارير المرفوعة (ليس تدقيقًا من الكود المحلي)

### Backend — Codex
- Branch: `codex/partykernel-p1-atomic-identity-2026-10-08`; HEAD reported `50a906470819aab9d034be80e799694c971dc83a`; worktree dirty/uncommitted 116 entries at latest report, may now be different.
- Atomic Person and Organization create routes; immutable canonical Party type/subtype relationship; safe canonical encrypted-ID profile read; FullName ADR Option A accepted; Person durable idempotency; tenant quota with concurrency control.
- Latest fix: quota losing race mapped to business error only for quota-row conflicts; unrelated concurrency exceptions propagate. Root soft-deleted subtype now hidden in child read routes and reappears on restore (targeted SQLite tests).
- Latest self-reported checks: backend build 0 warnings/errors; 310 Party application tests; 6 HTTP identity tests.
- **Still open:** Organization durable idempotency; legacy `POST /api/v1/Parties` root-only; generic Party Directory caller; legacy Person detail FLS HTTP verification (test gave empty 404), restrictions default empty unless configured; full subtype deletion/purge lifecycle; safe data integrity baseline; real provider runtime; frontend integration.
- Owner says pre-existing migrations applied: do not run them again; any NEW proposed schema additions need separate approval.

### Frontend — Antigravity
- Branch `feat/party-enterprise-directory`, local uncommitted.
- Claims completed Directory, Create Person, Create Organization, Quick Preview, Person 360, Organization 360, representatives/contacts/relationships/roles/audit metadata, bilingual UI, mobile; 22 Vitest passed and 10 Playwright Chromium tests passed **using mocked auth/API**, not true API+database E2E.
- Claims 10 screenshot files under Windows `reports/screenshots`, BUT these screenshots are NOT included in user-uploaded Antigravity reports; `100% visual match` is **not independently verified**.
- Antigravity claims `Idempotency-Key` sent for Org, but Codex confirms backend doesn't store durable Org receipts: header is NOT protection. Client Person key must remain stable for the same intent across retries.
- Frontend generic `PartyService.create()` still invokes legacy root-only endpoint according to Codex; Antigravity's report overclaims complete API alignment; require current source inspection.
- Suspicious UI semantics to correct: fake `Verified` badges, completeness score conflating optional data with verified identity, client-side duplicate matches that don't cover server data, unverified tax identifiers, contact secondary-write partial failures, unverified visual parity.

## Decisions to carry forward

- **Party canonical domain**: stable tenant-owned `PartyId`, exactly one subtype person/organization for valid new records; immutable type; no inferred name parts; not Identity User, HR staff, CRM Account, or ContactPoint.
- **Name ADR**: `PartyPerson.FullName` exact entered Unicode (command-required); structured components optional; Party DisplayName separate; legacy First/Last nullable and not guessed/backfilled; Organization LegalName distinct.
- **Progressive enrichment**: creating a Party doesn't universally require phone/ID/email; readiness depends on consuming context. No module changes now.
- **Security & privacy**: tenant boundaries, encrypted public IDs, safe FLS, no global phone uniqueness, no automatic merges, real verification separate from formatting or data existence.
- **Frontend**: actual design refs, SCRIPE existing component system and dark graphite + lime; visual parity requires screenshot-by-screenshot visual inspection and working features.
- **Platform shared**: search/idempotency generic infrastructure is cross-cutting; Party-specific identity match policies/domain ranking stay in Party. Another chat owns cross-cutting designs and code on isolated worktree when approved.

## Primary immediate focus in the new Contacts chat

1. Agree conceptual naming boundary: user-facing Contacts now vs technical namespace/module replacement (not approved yet).
2. Request actual local reference/code audit from agent **read-only** covering all `PartyKernel/Party` names and callers.
3. Capture Odoo demo screens through authorized interactive browser (the generic web fetch stopped at login) or owner screenshots; compare as *reference*, not clone.
4. Build decision-grade Odoo vs actual SCRIPE implementation vs SCRIPE target matrix and IA/wireflow.
5. Close P1 blockers and UX safely; don't re-run old migrations; use code-backed phased prompts only after decisions.
