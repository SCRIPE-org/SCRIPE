# PowerSync — package, backend connector, and service architecture

- URL: https://pub.dev/packages/powersync
- Additional URLs retrieved:
  - https://docs.powersync.com/configuration/app-backend/client-side-integration
  - https://docs.powersync.com/architecture/powersync-service
- Retrieved: 2026-08-16
- Type: package-registry + vendor-docs
- Credibility (1-5): 4 — pub.dev fields are canonical (5); the docs are accurate first-party product documentation but written to sell a commercial sync service (hence 4 overall for the evaluative claims).
- Recency: powersync **2.3.3**, "published 19 days ago" (approx. 2026-07-28)
- Bias: **Strong commercial incentive.** PowerSync sells a hosted sync service. Their docs frame sync as a solved problem you should buy. They also publish `sqlite_async` (file 118). Weigh the architectural *facts* (what the service requires) heavily; weigh the *recommendations* lightly.

## Verbatim quotes

### pub.dev registry fields

> Latest Version: 2.3.3 (published 19 days ago)
> 152 likes
> 160 pub points
> 30.9k downloads
> Publisher: powersync.com (verified publisher)
> Platform Support: Android, iOS, Linux, macOS, Web, Windows
> License: Apache-2.0

Description:

> "Sync Postgres, MongoDB, MySQL or SQL Server with SQLite in your app"

Paraphrase (NOT verbatim): the package enables "local-first apps with instantly-responsive UI/UX and simplified state transfer". Flutter Web support is in beta but described as "functionally ready for production use", with documented limitations.

### Backend connector (client-side integration docs)

> "you must pass a *backend connector* as an argument when you call `connect()` on the client-side PowerSync database."

> "You should define your `uploadData()` function to call your backend application API to upload and apply the write operations to your backend source database."

`fetchCredentials()` "returns an object with `token` (JWT) and `endpoint` fields" needed for PowerSync Service authentication.

### The upload queue (`ps_crud`)

> "Append an entry to `ps_crud` describing the operation"

> "both happen in the same transaction, the upload queue can never get out of sync with local data"

> "After each successful `uploadData()` call, the SDK checks whether there are more items in the upload queue. If there are, it calls `uploadData()` again immediately."

### Service requirement

> calling `connect()` "causes the PowerSync Client SDK to connect to the [PowerSync Service](/architecture/powersync-service) for the purpose of syncing data to the client-side SQLite database."

### PowerSync Service architecture

> The PowerSync Service is "the server-side component of the sync engine responsible for the *read path* from the source database to client-side SQLite databases."

Supported source databases: Postgres, MongoDB, MySQL, SQL Server, and Convex.

Replication mechanisms, per database:
- Postgres: logical replication
- MongoDB: change streams
- MySQL: binlog
- SQL Server: Change Data Capture
- Convex: document deltas

> "data is incrementally replicated using a change data capture stream"

Explicitly checked and NOT found: the service architecture docs make **no mention** of supporting an arbitrary custom REST API as a source for the read path. Only the listed database types appear as source options.

## What this supports / refutes

- **This is the decisive evidence for question 4, and it confirms the hypothesis rather than merely assuming it.** PowerSync is **asymmetric**:
  - The **write path** is pluggable. `uploadData()` is explicitly your integration point and can call any backend API — a bespoke `SubmitOfflineSyncBatch` endpoint would fit here.
  - The **read path is not pluggable.** The PowerSync Service replicates *directly from your source database* via logical replication / binlog / CDC / change streams. There is no documented way to feed the read path from a custom REST API.
- **Therefore: PowerSync is not usable for SCRIPE as specified.** Adopting it would require granting the PowerSync Service direct replication-level access to the backend database, bypassing the existing API, its authorization model, and its tenant fences. For a system holding minors' safeguarding data behind entitlement fences, that is not a configuration change — it is a security-architecture change, and it would relocate the tenant-isolation boundary out of the application layer. This is the concrete form of "off-the-shelf sync engines assume they own both ends", and it is confirmed, not assumed.
- **Supports (design lesson worth stealing) — three specific ideas:**
  1. **`ps_crud` is an outbox table.** The most mature commercial sync engine in the Flutter ecosystem implements exactly the pattern SCRIPE specified. This is strong convergent validation of the outbox design.
  2. **"both happen in the same transaction, the upload queue can never get out of sync with local data"** — the atomicity invariant, stated as the reason it is safe. SCRIPE's outbox append must be in the same drift transaction as the domain write. Non-negotiable.
  3. **Drain-until-empty loop.** "After each successful `uploadData()` call, the SDK checks whether there are more items in the upload queue. If there are, it calls `uploadData()` again immediately." Sequential, ordered, drain-to-empty — which is also what preserves dependency ordering.
- **Adoption signal**: 152 likes / 30.9k downloads. Small relative to drift (2.45k / 1.13M). Not a default; a specialist product for teams whose backend matches its supported source databases.
