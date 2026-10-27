# Platform Sales migration — proposal, not authorization

Status: **BLOCKED** on product ownership and scope decisions, PartyKernel readiness, contracts, production inventory, security approval and operational rehearsal. No migrations or transfers have been written or executed. See [inventory](05_ENTITLEMENTS_PLATFORM_SALES_INVENTORY.md) for source evidence and scope limitations.

## Proposed ownership and mapping

Maintain Entitlements as the sole writer until an approved CRM platform-sales boundary and visibility model exist. Keep subscription/edition/feature controls in Entitlements and tenant creation with the existing Identity/control-plane owner. Use a versioned handoff contract for explicit, separately authorized fulfillment, with a correlation key, outcome and retry semantics. No automatic provisioning when a CRM opportunity is marked Won.

| Legacy source | Candidate target | Required decision / evidence |
|---|---|---|
| Lead ID and parent ID | CRM lead plus immutable legacy ID mapping | Preserve graph and uniqueness; never infer parties solely from names. |
| Company/contact/email/phone | Lead snapshot and Party references | Preserve original values; only resolve/create Party through approved tenant-scoped Party contracts after duplicate review. Platform context is unresolved. |
| `New`, `Contacted`, `Qualified`, `Converted`, `Closed` | Approved CRM lead lifecycle | Explicit mapping and exceptions required; Converted is intended to denote conversion but can also be set by status-update handlers without provisioning. It is not proof of a tenant or automatically Won. Preserve raw value and reconcile separately. |
| Source, edition key, discovery, message, notes, owner and requested time | Equivalent commercial attributes or retained legacy projection | Map each field and identity; keep original raw values and access controls. |
| Converted tenant ID/time, subscription/override effects | Restricted fulfillment reference and historical linkage | Retain encrypted ID semantics and actual provisioning record; verify references; do not recreate tenants. |
| Activity and communication logs, including sender, recipient, content, status and time | Restricted history or read-only legacy projection | Preserve IDs, ordering, full payloads, failures and integrity; agree retention and privacy controls. |
| Lead custom-field definitions and values | Approved extension integration with mapped entity type and IDs | Reconcile values separately; lead creation and custom-field save are separate operations. Preserve failures and exceptions. |

## Controlled sequence

1. Inventory all writers and readers, public endpoints, website configuration, custom fields, events/jobs and permission scopes, including actual production schema/provider versions and record counts. Classify soft deletes and sensitive data. Agree retention, backups and recovery ownership.
2. Freeze versioned target contracts, field/status mapping, identity/tenant mappings and per-record visibility. Design explicit exception queues for ambiguous Party matching, unmapped statuses, orphan history and missing actors. Agree source-of-truth, audit and cutover criteria.
3. Build a read-only snapshot and deterministic dry run in an isolated approved environment. Generate mapping and exception reports without sending emails, provisioning tenants, publishing business events or mutating production. Check counts by status/source/deletion, parent graph, exact activity/log counts and hashes, timestamps, conversion links and authorized visibility. Reconcile both directions and investigate every discrepancy; preserve originals.
4. Implement and test an idempotent import keyed by stable legacy source and ID, with durable checkpoints, retries, no business side effects and a controlled delta capture. Do not assume current contact-sales deduplication is an idempotency guarantee. Choose a mechanism that covers changes while copying, including history and deletes; validate provider support and consistency.
5. Rehearse a single-writer switch: quiesce or queue all identified legacy writes, drain and reconcile the final delta, atomically route each write path through the chosen owner, then resume. A feature flag may route only if the actual flag infrastructure supports safe atomic control; a flag alone does not prevent dual writers. Verify public intake, existing admin functionality and privileged fulfillment before exposing the new path.
6. Compare totals, stable IDs, field hashes, lifecycle states, parent/tenant links, activity and communication history; reconcile failed or partial provisioning separately. Monitor write errors and queues. Run cross-tenant, record-level, role and PII authorization tests, and exercise duplicate intake, retry, concurrent changes and replay, rollback, notifications and conversion without unintended provisioning.
7. Retire each reader/writer only after its named owner verifies replacement, telemetry, compatibility and rollback window. Preserve a read-only historical source according to approved retention; removal requires a separate approval.

Rollback must be rehearsed **before** cutover. Once CRM accepts new writes, merely toggling traffic back loses those writes: establish a durable ordered change journal and tested reverse replay/reconciliation, or choose a forward-only repair plan with explicit business approval. Never replay external email or provisioning side effects. Define point of no return, checkpoints, operator decision criteria and audit evidence. No data movement or deletion is authorized by this document.

The current provisioning boundary has multiple independently observable outcomes: tenant/admin creation, subscription assignment, feature overrides and lead status/history persistence. A tenant can exist even when a later step fails; an assignment failure may be returned as a warning rather than undoing tenant creation. Dry-run and cutover reconciliation must classify each step separately and retain unresolved cases for an authorized operator. Do not assume the `signup-`-specific recovery path provides general idempotency for lead conversions. See [05](05_ENTITLEMENTS_PLATFORM_SALES_INVENTORY.md).
