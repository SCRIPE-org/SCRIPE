# Naming transition acceptance gates

## UI display rename acceptance (safe first wave)
- Party menu visible as **Contacts** in EN and **جهات الاتصال** in AR while preserving provider keys.
- Type chooser names **Person** and **Organization**, not phone/email records.
- Accessibility labels and keyboard navigation coherent; breadcrumb, page title, import/export descriptions aligned.
- Existing `/party-kernel/parties` bookmarks/deep links and permission checks continue working.
- No change to `PartyId`, route DTO JSON, `PartyKernel.Enabled`, `PartyKernel.Access`, Quota IDs or authorization rules.
- Existing frontend tests and screenshots reviewed; no unrelated module regressions.
- Rollback: restore only local presentation labels/routes without altering stored data.

## If deciding on a deeper technical rename later
- Owner signs ADR specifying why, exact target namespace/class names and consumer policy.
- Freeze inventories of internal and external API/event/SDK consumers with usage periods.
- Implement compatibility aliases/adapters (not forks of business records), versioned contracts and migration monitoring.
- Three EF providers reviewed and schema-safe tests; no table rename purely for a cosmetic change.
- Security providers and seeder/tenant entitlement continuity proved using fixtures.
- Zero root-only Party creation permitted before claiming identity closure.
- Full rollback plan including readers, write contracts and idempotency receipts; no blind Down migrations.
