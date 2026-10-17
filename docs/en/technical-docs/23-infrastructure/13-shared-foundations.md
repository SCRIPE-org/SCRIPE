# Shared Idempotency and Search Foundations

Module-owned business intent replay and authorization-safe multilingual search primitives.

SCRIPE provides reusable idempotency and search primitives. These helpers do not own module business records or policies; each bounded context adopts them through its own application and infrastructure paths.

## Module Ownership and Boundaries

The owning module keeps its DbContext, durable receipts, tenant filters, PBAC and field-level security checks, feature and quota rules, and response contract. Shared Core code may normalize or rank caller-provided values, but it must not query another module's persistence or define Party's contact, duplicate, or merge policies.

## Backend Idempotency

Use one stable key for one business intent. The owning module persists its receipt with the mutation and any required quota or outbox effects in the same local transaction where that module implements the guarantee. A matching key and canonical request can replay the stored result; reusing the key with a changed request should conflict. Recheck current tenant and authorization before replay. Outbox delivery remains at least once, so durable consumers need idempotent processing and an inbox receipt committed with their own effect.

```text
Intent key K1 + payload A → first request
Retry K1 + payload A → same-intent replay candidate
Retry K1 + payload B → conflict candidate
New business intent → new key K2
```

> [!TIP]
> The key belongs to one user intent, not one network attempt. Confirm the module's endpoint contract, key scope, retention, and current-authorization behavior before relying on replay.

## Frontend Intent Lifecycle

Create an idempotency key when a user starts a business intent and retain it for retries of that unchanged intent, including a retry after response loss. A changed payload or a new intent needs a new key. Per-attempt replay-protection nonces are separate transport values and must not replace the stable business key. The shared Axios transport does not make every POST safe to retry automatically; callers must opt into an endpoint's idempotency contract.

## Multilingual Search and Authorization

Use a versioned normalization profile and explicit exact, prefix, token, or fuzzy match classes. Fuzzy similarity is a retrieval aid, never proof of identity or permission to merge. The owning module applies tenant, PBAC, field-level security, feature, and quota rules before returning results or observable counts; it also bounds pages and defines deterministic sorting. Phone and email normalization supports comparison only and does not establish identity equality.

## Adoption and Evidence Boundaries

OrganizationCore is a verified adopter for branch lookup on PostgreSQL and SQL Server. HRMS is a verified adopter for bounded email-domain alias lookup through its registered HTTP path on PostgreSQL. These results prove only the behaviors exercised by their tests. Party remains independently owned: shared helpers and the handoff contract do not mean Party has adopted them or authorize shared persistence access.

---

## See Also

- [Outbox Pattern](../../technical-docs/23-infrastructure)
- [Staff Directory & Competency Frameworks](../../technical-docs/09-module-hrms)

