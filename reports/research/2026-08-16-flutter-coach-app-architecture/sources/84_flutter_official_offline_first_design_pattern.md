# Flutter official docs — Offline-first support (design pattern)
- URL: https://docs.flutter.dev/app-architecture/design-patterns/offline-first
- Retrieved: 2026-08-16
- Type: official-docs (first-party Flutter team)
- Credibility (1-5): 5 — Flutter's own architecture guidance.
- Recency: unknown (no publication date rendered on the page I retrieved)
- Bias: first-party; prescriptive about architecture, deliberately non-prescriptive about product decisions.

## Verbatim quotes

Definition:
> "An offline-first application is an app capable of offering most or all of its functionality while being disconnected from the internet. Offline-first applications usually rely on stored data to offer users temporary access to data that would otherwise only be available online."

**On it being a spectrum, and a developer decision — the key passage:**
> "Some offline-first applications combine local and remote data seamlessly, while other applications inform the user when the application is using cached data. In the same way, some applications synchronize data in the background while others require the user to explicitly synchronize it. It all depends on the application requirements and the functionality it offers, and **it's up to the developer to decide which implementation fits their needs**."

**Where the logic belongs — the repository layer:**
> "As explained in the common architecture concepts guide, repositories act as the single source of truth. They are responsible for presenting local or remote data, and should be the only place where data can be modified. In offline-first applications, repositories combine different local and remote data sources to present data in a single access point, independently of the connectivity state of the device."

The page's own stated takeaways, verbatim:
> "The key takeaways are:
> - When reading data, you can use a `Stream` to combine locally stored data with remote data.
> - When writing data, decide if you need to be online or offline, and if you need synchronizing data later or not.
> - When implementing a background sync task, take into account the device status and your application needs, as different applications may have different requirements."

Local storage referenced: the page uses a `DatabaseService` for local persistence, referencing "the [Persistent Storage Architecture: SQL](/app-architecture/design-patterns/sql) recipe", combined with an `ApiClientService` for remote.

## What this supports / refutes

- **CONFIRMS official Flutter offline-first guidance EXISTS** and is a first-party architecture design-pattern page.
- **DIRECTLY SUPPORTS the "defer offline but design the repository boundary for it" position**, on three grounds:
  1. The page places all offline/sync logic **in the repository**: "repositories combine different local and remote data sources to present data in a single access point, independently of the connectivity state of the device." If the repository is the seam, then a repository that today wraps only `ApiClientService` can later add `DatabaseService` **without changing view models** — because view models already only see the repository.
  2. It frames offline-first as a **spectrum of implementations**, not a binary: seamless-vs-informed, background-sync-vs-manual-sync. "It all depends on the application requirements... it's up to the developer to decide which implementation fits their needs." Flutter explicitly declines to say "always build offline-first".
  3. Its companion SQL page (source 83) says the `DatabaseService` implementation is swappable between sqflite/sqlite3/drift — so neither the *presence* nor the *identity* of the local store is baked into the app above the repository.
- **REFUTES the strong claim that Flutter officially tells you to build offline-first up front.** No such instruction appears. The page gives no guidance on *when* to adopt offline-first; the decision is explicitly left to the developer.
- IMPORTANT SCOPE LIMIT — what this does NOT make cheap: the page's own takeaways flag **writes** and **background sync** as the hard parts ("decide if you need to be online or offline, and if you need synchronizing data later"). Read-caching is genuinely deferrable behind a repository. **Offline writes with later reconciliation are a data-model concern** (conflict resolution, sync state, tombstones, server-side idempotency) that a repository interface alone does not absorb. The boundary defers the *storage plumbing*, not the *write-conflict semantics*.

## Not verified
- No publication or last-updated date rendered on the page in my retrieval.
- I did **not** find, in official Flutter docs, any cost/benefit analysis of retrofitting offline later. Claims about retrofit cost in this research come from non-official secondary sources of low credibility (see final report's "could not verify").
