# Legacy Platform Sales / Entitlements Extraction Plan

**Historical evidence from Oct-8 RC2:** `Entitlements` included `PlatformLead`, `LeadActivity`, `LeadCommunicationLog`; legacy API `Host/API/Controllers/Entitlements/LeadsController.cs`, public `/contact-sales` and `ConvertLeadToTenant` provisioning-before-status saga with partial-failure risk. **These are 2026-10-08 static observations, not a claim about current code.**

**Target:** HQ CRM commercial records with preserved legacy provenance; Control Plane owns provisioning, Entitlements owns subscriptions/editions. Migrated `Converted` means a historical tenant conversion fact, **not** generic Opportunity Won. `Closed` may be semantically ambiguous; never guess Lost.

1. **Read-only current inventory** (SCRIPE-741): actual tables/columns/providers/migrations, API and frontend consumers, jobs/notifications/outbox, public intake, data counts by tenant, duplicates/null/orphans, actor and encrypted tenant links, consent/retention.
2. **Mapping and replay-safe adapter:** immutable LegacyOrigin IDs, raw snapshots and original timestamps, status enum mapping + preservation, historical communications restricted, no resend. Document unknown actor/retention; no “best guess” Party merges.
3. **Preparation:** approved C1, feature flags, trusted HQ intake identity, idempotency receipt/outbox, conversion permission boundaries, initial backfill dry-run and exception queue.
4. **Non-destructive dual read + ONE canonical writer** at any moment; shadow compare sorted metrics and data shape; feature flag traffic measured with health/rollback controls.
5. **Operator-approved cutover** and recovery: rehearsal with failed publish/DB commits, Replay without duplicates, checksums and tenant links, monitoring and independent authorization of fulfillment.
6. **Retire legacy only after** all consumers proven migrated, historical retention/audit and source IDs preserved, rollback signed. No delete/migrate production on planning instruction.

**Blockers:** SCRIPE-741 before SCRIPE-742; SCRIPE-743 typed handoff before SCRIPE-742; SCRIPE-731 current baseline before both. Flag any orphan or inconsistent conversion for manual policy; don't silently correct production business history.
