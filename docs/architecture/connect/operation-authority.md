# Operation authority and recovery

[SCRIPE-943](https://scripe.atlassian.net/browse/SCRIPE-943) · [Source trace](https://drive.google.com/file/d/1h-vY3lPn8aXSpK-JWo7a0ngEChBCzP8b/view) · [IAR002 disposition](https://scripe.atlassian.net/browse/SCRIPE-944)

**Scope.** This matrix separates the right to read, the right to command and the evidence that confirms an effect. It describes existing boundaries and the tests an owner must accept. No external writer or new interface is approved here. Apply every row within one tenant, realm, resource and effective field scope. Reject an unbound tenant or a caller without current permission.

## Ownership matrix

| Fact or attribute group | Writer and command boundary | Reader or confirmer | Binding and freshness | Permitted fallback |
| --- | --- | --- | --- | --- |
| Reservation state, resource and history | Venue alone validates lifecycle changes. CONNECT has no command. | Venue operational query returns a scoped snapshot. | Tenant, reservation and current resource hierarchy. Query time bounds the observation. | Re-read through Venue after access recovers. A missing record or revoked scope reveals no alternate copy. |
| Contact and resource enrichment | Contacts and Venue own their respective facts. A booking reader cannot edit them. | Each producer authorizes its own display fields. | Preserve producer identity and resource scope. Independent reads may differ in age. | Omit unavailable enrichment. Never infer a payer or grant from a display label. |
| Commercial capability | Host registration and tenant flags are separate inputs. Entitlements controls eligibility. | Core resolves supported settlement modes. The result cannot confirm payment. | Current tenant, deployment, flags, requested mode and total at decision time. | Reject an unsupported explicit mode. No fabricated paid state or silent enablement. |
| Authorization and capture | Finance and the applicable provider must confirm the exact contract before use. | Confirm each stage independently against the original attempt. | Keep tenant, operation, provider, account and attempt identity fixed. Provider freshness terms await agreement. | With an uncertain response, hold and reconcile the same attempt. Never reroute. |
| Recorded external payment | Finance validates the command and owns the SCRIPE fact. | Finance readback proves recording only. | Tenant and original external reference, payload and replay checks. | Exact replay may return the existing record. Reject conflicting reuse. Never post a second effect. |
| Refund | Finance owns operational reconciliation. The provider command contract needs owner confirmation. | Original payment and independently confirmed reversal. | Original binding and refundable balance. Revalidate before any new decision. | Resolve uncertainty on the same binding. No default-provider retry. |
| Settlement reference and ledger entry | Separate reservation metadata, Finance operational reconciliation and an external ledger posting. | Each owner confirms its own fact. Final cross-domain effect awaits IAR002. | Source-specific reference and observed time. Missing evidence means unknown. | No shadow receivable, implicit posting or reservation update. |
| Projection, event or notification | Producer owns the source. A subscriber may own only its approved derived fields. | A delivery acknowledgement proves receipt at most. | Require source version, tenant, origin and freshness before using a copy. | Quarantine contradictory or out-of-order facts. Recover via the owner. No last-write-wins. |

## Evidence from existing producers

Backend comparison commit [b8e73ea9](https://github.com/SCRIPE-org/SCRIPE-Backend/tree/b8e73ea9d85467df2cfe14c1d1a7bc1f8e3bed5a). This is a source observation. It cannot establish deployment or production configuration.

- [CommercialCapabilityResolver](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/b8e73ea9d85467df2cfe14c1d1a7bc1f8e3bed5a/src/Core/Core.Application/Services/CommercialCapabilityResolver.cs) checks registration and tenant flags separately. It rejects an empty tenant, negative total and unknown mode. Mode selection cannot confer command permission.
- [RecordExternalPaymentCommandHandler](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/b8e73ea9d85467df2cfe14c1d1a7bc1f8e3bed5a/src/Modules/Finance/Finance.Application/Commands/RecordExternalPaymentCommandHandler.cs#L96-L208) and its [persistence path](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/b8e73ea9d85467df2cfe14c1d1a7bc1f8e3bed5a/src/Modules/Finance/Finance.Application/Commands/RecordExternalPaymentCommandHandler.Persistence.cs#L53-L85) distinguish replay from conflicting records, including a uniqueness collision. Do not generalize those checks to the gateway.
- [Signup checkout](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/b8e73ea9d85467df2cfe14c1d1a7bc1f8e3bed5a/src/Modules/Entitlements/Entitlements.Application/Commands/Billing/CreateSignupCheckoutSession/CreateSignupCheckoutSessionCommandHandler.cs#L158-L229) selects a default before replay lookup. [Recovery](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/b8e73ea9d85467df2cfe14c1d1a7bc1f8e3bed5a/src/Modules/Entitlements/Entitlements.Infrastructure/BackgroundJobs/PendingSignupSessionRecoveryJob.cs) uses stored gateway information but includes a Stripe fallback for an unparseable value. This separate Entitlements path needs an owner review before relying on continuity. It proves neither a duplicate nor a Booking implementation.
- [Webhook dispatch](https://github.com/SCRIPE-org/SCRIPE-Backend/blob/b8e73ea9d85467df2cfe14c1d1a7bc1f8e3bed5a/src/Core/Core.Application/Behaviors/WebhookDispatchBehavior.cs#L50-L115) can skip or log dispatch separately from handler success. A notification alone cannot confirm the consumer's business action.

## FX-943 review cases

[CB-04](https://drive.google.com/file/d/1GGfh4GDH6yGj92I687jdHrlUy7re-LuT/view) trace 17–21 and [DATA-DEC-01](https://drive.google.com/file/d/1j26jZn1QQ3kbZlOth7gT0xmrTd15JPdv/view) trace 233–238. Retain the original fixture assignments in the source ledger.

| Exercise in an approved isolated fixture | Required evidence | Reject |
| --- | --- | --- |
| Tenant A reader attempts another tenant's operation or a non-owner update | Denial before side effects, unchanged owner state and a redacted audit record | Leaked facts, a direct table write or client-selected authority |
| A stale projection arrives after a newer owner version | Preserve the newer observation and flag the conflict. Re-read the source when permitted. | Arrival order replacing the authoritative version |
| Provider A times out after submit, then default changes to B | One attempt identity, no B submission, pending until A confirms, at most one economic effect | Treating HTTP success as payment or retrying a side effect |
| Two matching payment commands race, then a conflicting amount arrives | One recorded fact, deterministic replay, explicit conflict and separate settlement proof | A duplicate, overwrite or inferred settlement |
| Writer cutover with an in-flight operation | Fence new writes, drain or reconcile the old binding, compare versions and totals, then authorize one writer. On discrepancy keep the fence and reconcile before rollback. | Concurrent authorities, rekeying existing facts or blind failback |

These cases await owner-approved fixtures and independent review. No external call, provider-mode qualification, data migration or rollback was performed. Preserve all stable IDs and current consumers. [SCRIPE-945](https://scripe.atlassian.net/browse/SCRIPE-945) needs the Architecture decision on composition and the affected domain decisions before accepting the corresponding assertions.
