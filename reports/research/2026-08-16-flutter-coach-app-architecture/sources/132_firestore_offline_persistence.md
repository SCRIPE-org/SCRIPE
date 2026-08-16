# Firebase Firestore — Enable offline persistence

- URL: https://firebase.google.com/docs/firestore/manage-data/enable-offline
- Retrieved: 2026-08-16
- Type: official-docs (vendor)
- Credibility (1-5): 5 for factual product behaviour — first-party Google documentation of their own product.
- Recency: unknown exact revision date; content reflects current Firestore including "Enterprise edition" and Pipeline operations, so it is current material.
- Bias: Google vendor documentation. Incentive to present managed offline sync as complete and low-effort. Included here as a **comparison baseline** for what a fully-managed offline stack does and does not give you — not as a candidate for SCRIPE, whose store is contractually SQLite and whose server protocol is already fixed.

## Verbatim quotes

> offline persistence lets apps "cache a copy of the Cloud Firestore data that your app is actively using, so your app can access the data when the device is offline."

> "Cloud Firestore synchronizes any local changes made by your app to the Cloud Firestore backend."

Conflict model (paraphrase, NOT verbatim): the synchronization model uses "last write wins" for multiple changes to the same document.

Cache provenance:

> `fromCache` = true means "the data came from the cache and might be stale or incomplete"

> `fromCache` = false means data is "complete and current with the latest updates on the server"

Query behaviour:

> "Querying works with offline persistence"

> "an empty result is returned if there are no cached documents"

Platform and edition limits:

> "Pipeline operations don't support offline persistence"

Offline persistence is available on Android, Apple and web platforms only.

Cache size (paraphrase, NOT verbatim): default cache size is 100 MB; configurable with a 1 MB minimum, or cleanup can be disabled with an unlimited setting.

Explicitly checked and NOT found: the page does **not** specify how long pending writes remain queued before synchronization, nor any timeout or expiry semantics for the pending-write queue.

## What this supports / refutes

- **Out of contract regardless**: Firestore is a document store. SCRIPE's local store is contractually "SQLite/local store", and the server protocol is a fixed bespoke endpoint. Firestore cannot be the answer. Filed as a baseline, not a candidate.
- **Supports the case for an explicit outbox**, by showing what you give up with a managed engine:
  - **Conflict policy is fixed at last-write-wins.** SCRIPE requires `baseVersion` optimistic concurrency with server-side conflict creation. A managed engine's built-in policy is not negotiable.
  - **The pending-write queue is opaque.** The docs do not state how long writes stay queued or what happens on expiry — and there is no documented way to inspect, reorder, or express dependencies between queued writes. For a coach app where a full training session's data must provably survive a week offline, an unspecified retention policy on the write queue is an unacceptable unknown. An explicit outbox table makes retention, ordering, and depth **inspectable and testable**.
  - **Provenance is one boolean.** `fromCache` tells the UI the data "might be stale or incomplete" but not how stale, not which operations are still pending, and not which entities are affected. A first-class outbox lets the coach app show precise pending/failed state per entity.
- **Useful confirmation of a general truth**: every mature offline stack surveyed (Firestore, PowerSync, Brick) implements *some* durable pending-write queue. The disagreement is only over whether you own it. Where the conflict protocol is externally fixed and non-standard, as it is for SCRIPE, you must own it.
