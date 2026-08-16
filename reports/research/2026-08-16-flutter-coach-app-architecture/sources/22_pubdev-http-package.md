# pub.dev — package:http (dart.dev first-party HTTP client)
- URL: https://pub.dev/packages/http
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — registry page for the Dart team's own HTTP package
- Recency: version 1.6.0, published 2025-11-10T18:27:56Z (per pub.dev API; page renders this as "9 months ago")
- Bias: Dart team's own package; incentive to present `Client` composition as sufficient and to avoid endorsing third-party clients.

## Verbatim quotes

Page metrics as rendered:

> **Current Version:** 1.6.0
> **Published:** "9 months ago"
> **Likes:** 8.4k (8,467 via API)
> **Pub Points:** 160
> **Downloads:** 10.9M (10,868,118 / 30 days via API)
> **Publisher:** dart.dev (verified publisher)
> **License:** "BSD-3-Clause"

Package description (pubspec):

> "A composable, multi-platform, Future-based API for HTTP requests."

On extension points — the README's stated mechanism instead of interceptors:

> "Libraries wishing to add behavior should create a subclass of BaseClient that wraps another Client and adds the desired behavior."

On testing, the package points at dependency injection of a `Client` rather than a global interceptor chain, using `MockClient`.

## What this supports / refutes

- SUPPORTS: **`package:http` has no interceptor concept, by design.** Its official extension model is decorator-style subclassing of `BaseClient` wrapping another `Client`. There is no `onRequest`/`onResponse`/`onError` pipeline, no queued variant, and no built-in retry.
- SUPPORTS: **`package:http` is the download-volume leader (10.87M/30d)** — but that is inflated by it being a transitive dependency of a very large number of packages (including many Flutter packages), not evidence that apps use it directly as their app-level client.
- SUPPORTS: **It ships slowly.** 1.6.0 on 2025-11-10 is the newest release, ~9 months stale relative to dio's 2026-07-25.
- REFUTES: any plan that assumes "we can just add interceptors to package:http later." Doing token-refresh, retry, logging and tracing on `package:http` means either hand-rolling a `BaseClient` wrapper stack or adopting an unofficial third-party interceptor package (see file 31).
- IMPLICATION for a coach app with auth: choosing `package:http` means writing the concurrent-401 single-flight refresh yourself inside a `BaseClient` subclass, with no library primitive (no `QueuedInterceptor`, no `fresh_dio`) to lean on.
