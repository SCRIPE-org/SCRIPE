# Third-party offline-first approaches: brick_offline_first, and a drift-based sync write-up

Two distinct sources, both third-party. Rated separately.

---

## Source A — brick_offline_first

- URL: https://pub.dev/packages/brick_offline_first
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for the registry fields (canonical); 3 for the README's design claims (unverified uploader, single-maintainer project).
- Recency: **4.0.2, "Published: 9 months ago"** (approx. 2025-11)
- Bias: Community package, no obvious commercial incentive; also no organisational backing.

### Verbatim quotes

> Latest Version: 4.0.2
> Published: 9 months ago
> Likes: 116
> Downloads: 6.39k weekly
> Pub Points: 150
> Publisher: Unverified uploader
> License: MIT
> Platform Support: Android, iOS, Linux, macOS, Windows

Description:

> "A Brick domain that routes data fetching through local providers before remote providers."

On the queue:

> tracks unsuccessful requests in a SQLite database separate from the one that maintains application models

> "the queue ignores requests that are not `DELETE`, `PATCH`, `POST`, and `PUT` for REST. In GraphQL, `query` and `subscription` operations are ignored."

On per-request policy (paraphrase, NOT verbatim): default behaviour can be overridden per request via a `policy:` parameter (e.g. `OfflineFirstUpsertPolicy.localOnly`) for `delete`, `get`, `getBatched` and `upsert`.

### What this supports / refutes

- **Supports**: Brick is the closest off-the-shelf fit to SCRIPE's shape, because unlike PowerSync it works against a **REST/GraphQL API** rather than requiring database replication access. It is the only credible "adopt rather than build" candidate found.
- **Refutes it as the choice for SCRIPE**, on four counts:
  1. **It queues HTTP requests, not domain operations.** The queue is a retry buffer for failed REST calls. SCRIPE's contract is an *operation log* with `operationId`, `clientSequence`, `baseVersion`, `schemaVersion`, `capturedAtUtc`, typed payload and `attachmentRefs`. Modelling that on top of a request-retry queue means fighting the abstraction — the semantics live in the HTTP envelope rather than in typed columns you can query, order, and reason about.
  2. **It targets one-request-per-mutation REST semantics.** SCRIPE's server exposes a batch endpoint (`SubmitOfflineSyncBatch`) with server-side conflict creation. That is not the shape Brick's queue emits.
  3. **No dependency ordering between operations.** Nothing in the retrieved material describes preserving referential order when one queued operation references an entity created by another.
  4. **Staleness and support risk**: last published ~9 months before retrieval, 6.39k weekly downloads, unverified uploader. For the component that guarantees no coach loses a session's data, that is thin.
- **Note**: it maintains the queue "in a SQLite database separate from the one that maintains application models" — which means the queue write and the model write are **in different databases and therefore cannot be one transaction**. This directly violates the atomicity invariant that PowerSync explicitly guarantees (file 130) and that SCRIPE needs. This is a substantive architectural objection, not a preference.

---

## Source B — "Building Offline-First Flutter Apps with Drift — The Complete 2026 Guide"

- URL: https://flutterstudio.dev/blog/offline-first-flutter-drift.html
- Retrieved: 2026-08-16
- Type: community-blog
- Credibility (1-5): **2** — anonymous/low-authority content site, no named author retrieved, no citations, and reads as SEO-oriented material. Included only as *convergent* evidence, never as a basis for any claim on its own.
- Recency: publication date shown as **February 23, 2026**
- Bias: Content-marketing incentive; no product being sold that was identifiable from the fetch.

### Verbatim quotes

Proposed `PendingOperations` table:

```
- id (integer, auto-increment)
- tableName (text) — which table was affected
- recordId (text) — UUID of the record
- operationType (text) — 'create', 'update', or 'delete'
- payload (text) — JSON of the full record
- createdAt (dateTime)
- retryCount (integer)
```

> "every local write is also recorded in a pending operations queue for later sync"

> "Process all pending operations in order"

On conflicts:

> "compare timestamps — the more recent write wins"

> "store both versions and let the user choose"

> "Use last-write-wins for most apps — it covers 90% of cases with zero UI complexity."

On approach (paraphrase, NOT verbatim): the guide implements the sync engine by hand on drift + Riverpod + WorkManager, and recommends no third-party sync framework.

### What this supports / refutes

- **Supports (weakly, as convergence only)**: an independent practitioner writing about drift offline-first in 2026 arrives at a hand-rolled outbox table on drift rather than adopting a framework — the same conclusion the official Flutter page (file 129) and this investigation reach by other routes.
- **Refutes its own conflict guidance for SCRIPE**: it recommends last-write-wins. SCRIPE's contract specifies `baseVersion` optimistic concurrency with **server-side conflict creation** — a deliberately stronger model. LWW would silently discard a coach's safeguarding note edit. Do not carry this recommendation across.
- **Notable gap confirming SCRIPE's design is more demanding than the common pattern**: its schema has no `operationId` (no dedup), no `clientSequence` (ordering is by autoincrement id only), no `baseVersion`, no `schemaVersion`, and no attachment references. The community baseline is materially weaker than SCRIPE's contract, which means **there is no prior-art implementation to copy wholesale** — only the shape to confirm.
