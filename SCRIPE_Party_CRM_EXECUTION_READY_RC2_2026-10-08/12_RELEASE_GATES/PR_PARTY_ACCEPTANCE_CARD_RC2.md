# Accept / Reject Party PR card (fill from actual runs)

## Backend P1
- [ ] Branch from actual main SHA, changed paths restricted, `git diff --check` clean.
- [ ] Explicit create Person/Org emits one complete canonical Party+matching subtype, fails atomically on injected DB failure. **Prove with actual DB transaction integration test**, not mock-only.
- [ ] Type mutation and subtype PartyId reassignment rejected through all endpoints; tenant foreign reference indistinguishable from missing.
- [ ] No uncontrolled natural name splitting: Arabic one-token original survives roundtrip, new schema migrations preserve old names.
- [ ] Root old POST remains operational while consumer migration planned; link ticket for incomplete-Party legacy source.
- [ ] Relevant permission/feature/quota checks passed, no root-only/foreign tenant records created by new endpoints, FLS safe.
- [ ] dotnet build and affected tests run with exit codes + logs; provider-generated migration & isolated apply/rollback status reported for PG/SQLServer/Oracle.
- [ ] API contract examples, errors, protected ID, migration/backfill, exact SHA, docs updated in pack.

## Frontend Party
- [ ] New People/Organizations directory and detailed profile; no manual PartyId anywhere; Type immutable in edit.
- [ ] Backend contracts mapped via View→ViewModel→Repository→Service; permissions and feature flags correct.
- [ ] Async/search uses server endpoints; no client fuzzy scanning; no PII disclosure in suggestions.
- [ ] Legacy Venue Quick Create bridge moved to atomic endpoint **after backend readiness**, with no deposit/booking refactor.
- [ ] Arabic RTL and English LTR, responsive mobile, keyboard, keyboard traps/focus, empty/loading/error, accessible labels tested.
- [ ] Targeted tests/typecheck/lint/build, before/after UI review; no unrelated refactor in PR.

## CRM readiness gate
- [ ] Founder-approved 6 D1-D6 product decisions and stage/permission rules.
- [ ] Existing Entitlements lead field map and SaaS/non-SaaS outcome separation, idempotency/saga control plan.
- [ ] Party identity/search API stable + protected read projection available; CRM-W1 scoped tickets ready.

Use `BLOCKED`, `NOT_RUN`, `FAILED`, `PASS`, each with link to actual log and SHA. No `100% enterprise quality` assertion without evidence.
