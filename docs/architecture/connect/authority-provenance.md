# Who can confirm a business outcome?

[SCRIPE-944](https://scripe.atlassian.net/browse/SCRIPE-944) · [Decision sources and fixtures](https://drive.google.com/file/d/1h-vY3lPn8aXSpK-JWo7a0ngEChBCzP8b/view) · [Parent contract](https://scripe.atlassian.net/browse/SCRIPE-890)

**Review disposition.** The historical wording of CB-02 can be recovered. IAR002 still needs Booking and Finance to sign the writer and confirmer for each applicable operation. Until then, preserve existing ownership and block only changes that rely on a disputed assignment. This record grants no write access.

## CB-02 and the Organization decision

| Evidence | What it establishes | Limit |
| --- | --- | --- |
| [R65 CB-02, lines 22–26](https://drive.google.com/file/d/1q4Os9Ab9nuNBKF8DsNg7JXQMDMSZEi5J/view) | Essential trust services apply to every customer. OrganizationCore is conditional at platform level. | The recovered Drive text omits a qualification at the end of register line 016. |
| [Source ledger, CB-02-SRC-L016](https://app.notion.com/p/438000b9354d8198a659cc7550294c0a) and [SR-001](https://app.notion.com/p/438000b9354d8173aab6debd7d8e65da) | “Organization governance is separate Session 02; no conclusion yet on exact legal entities/hierarchy.” | A historical deferral alone cannot establish the current hierarchy or invalidate subsequent decisions. |
| [Restored Notion note](https://app.notion.com/p/435000b9354d81ac904bda721f6d761f) | The caveat is already recorded beside the decision. | Keep the raw Drive record immutable. Source custodian reconciliation remains open. |

**FX-944 · trace 7–11.** For a tenant with workforce and customer identities, compare the existing realm, account, contact, employment and scoped organization references. Preserve the revised IAM separation. A shared email, provider login or unified administrative experience cannot link accounts. Removing CRM or HRMS must leave tenant isolation, entitlement checks, authorization, field restrictions and audit intact. An absent required organization reference blocks the affected action. Never synthesize a branch tree, universal account or cross-tenant person directory.

## IAR002 and settlement

[CB-04 lines 22–26](https://drive.google.com/file/d/1GGfh4GDH6yGj92I687jdHrlUy7re-LuT/view) allows external settlement as a composition example. [DATA-DEC-01 lines 32–36, 55 and 64–65](https://drive.google.com/file/d/1j26jZn1QQ3kbZlOth7gT0xmrTd15JPdv/view) keeps operational payments and reconciliation with SCRIPE even when the ledger is external. The two statements can coexist only when the exact facts and operations are distinguished. An external ledger entry cannot by itself settle a SCRIPE payment.

| Operation | Invariant to preserve | Sign-off required before changing the binding |
| --- | --- | --- |
| Reservation lifecycle | Venue enforces reservation rules. Reading a reservation grants no change rights. | Booking identifies the command, expected version and terminal reservation state. |
| Authorization | A provider acknowledgment alone cannot prove capture. | Finance identifies the original attempt, authorized instrument binding and authoritative authorization evidence. |
| Payment recording | SCRIPE owns the operational record. Preserve tenant and economic identity on replay. | Finance distinguishes recorded fact, capture confirmation and reconciliation outcome. |
| Refund | Keep the original payment and provider reference across provider changes. | Finance identifies reversal authority, remaining amount, duplicate fence and final confirmation. |
| Settlement and ledger | Distinguish the provider outcome, operational reconciliation and ledger posting. | Finance and Booking agree which confirmed fact, if any, permits a reservation transition. |

**FX-944 · trace 17–21 and 233–238.** For tenant A, submit once through binding A, lose the acknowledgement, then change the default to B. Reconcile through the original binding using the original operation identity. Require one business effect at most, an unresolved state until confirmation, and an auditable conflict on contradictory results. Reject a different tenant, a second writer, an unverified callback or a changed payload under the same identity. Do not retry through B, create shadow receivables, infer payment from HTTP status or overwrite by arrival time.

## Evidence required to lift the affected hold

Record the tenant and operational scope, attribute group, command owner, confirmation source, caller permission, binding and version, freshness, deduplication key, unresolved-state handling, cutover fence and rollback reconciliation for each row. Attach the source owners’ decisions and evidence to SCRIPE-944. Escalate a material disagreement with the conflicting source lines intact. Architecture signs the supported composition, and [SCRIPE-945](https://scripe.atlassian.net/browse/SCRIPE-945) independently checks the fixtures. Preserve [Plan R1](https://drive.google.com/file/d/1JIuMH2nVT1gt1jcJvJIPVmkM6xSQHr03/view) Q2 before connector mutation or financial integration.

These are required observations for review. No provider request, replay, migration, operational change or independent acceptance occurred in this source reconciliation.
