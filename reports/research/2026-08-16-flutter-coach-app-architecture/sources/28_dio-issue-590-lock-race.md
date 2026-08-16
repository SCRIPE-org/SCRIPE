# dio GitHub issue #590 — "Locking interceptors doesn't work when multiple requests are enqueued"
- URL: https://github.com/cfug/dio/issues/590
- Retrieved: 2026-08-16
- Type: github (issue tracker)
- Credibility (1-5): 4 — real bug report on the canonical repo, and it is the issue dio's own README cites by number as the motivation for `QueuedInterceptor`. Docked one point because the fetched render did not expose a maintainer reply, so I can only verify the report and its closure.
- Recency: issue is closed; exact open/close dates not captured in the fetched render — recorded as unknown
- Bias: reporter-side framing; a single user's reproduction.

## Verbatim quotes

> **Issue Title:** "Locking interceptors doesn't work when multiple requests are enqueued"

> "If multiple requests are enqueued while the lock is active, once it becomes unlocked, all of the requests run at once, rather than executing sequentially."

State: closed. No maintainer response text was visible in the fetched page render — **FETCH INCOMPLETE** on the comment thread.

Cross-reference: the dio README's QueuedInterceptor section cites this issue by number verbatim —

> "However, in some cases we expect that requests enter the interceptor sequentially like #590."

## What this supports / refutes

- SUPPORTS: **the historical lock API was broken for exactly the concurrent-auth case.** The reported failure — "once it becomes unlocked, all of the requests run at once" — is the thundering-herd version of the 401 refresh race: N requests park behind the lock, then all resume simultaneously, and (if each then re-checks and refreshes) all hit the refresh endpoint.
- SUPPORTS: **`QueuedInterceptor` exists specifically because of this class of bug** — dio's README names #590 as the motivating case, which is a direct, first-party causal link between the concurrency problem and the recommended primitive.
- SUPPORTS (indirectly): this is why lock/unlock was removed from dio 5.x (see file 27) rather than fixed in place.
- REFUTES: any suggestion to reintroduce a lock-style mechanism in application code as the primary fix. The library tried that shape and abandoned it.
- CAVEAT: I could not verify a maintainer statement in this thread. Do not attribute any resolution language to the dio maintainers on the basis of this source alone; the README quote (file 25) is the safe first-party citation.
