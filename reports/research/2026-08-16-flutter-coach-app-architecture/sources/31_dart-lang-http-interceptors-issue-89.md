# dart-lang/http issue #89 — "Add support for interceptors" (official status)
- URL: https://github.com/dart-lang/http/issues/89
- Retrieved: 2026-08-16
- Type: github (official Dart team repository issue tracker)
- Credibility (1-5): 4 — canonical repo, but the fetched render did not expose a Dart-team response, so the "why" behind the closure is unverified
- Recency: opened June 22, 2017; state: Closed
- Bias: none material; issue tracker.

## Verbatim quotes

> **Issue Title:** "Add support for interceptors"

> **Current State:** Closed

> **Date Opened:** June 22, 2017

> **Labels:** None (the issue shows "No labels")

Opening request, as rendered:

> apps want to register things like "whenever an HTTP request goes out, give me a hook into it"

> **Official Dart Team Response:** The page content provided does not include any official response from the Dart team regarding whether interceptors will be added to package:http.

— **FETCH INCOMPLETE** on the comment thread; no maintainer statement retrieved.

Corroborating (community, lower credibility — search-result level only, **not** individually fetched): third-party packages exist specifically to fill this gap, including `http_interceptor`, `intercepted_client`, and `http_client_interceptor` (all on pub.dev). Their existence is itself evidence that the core package does not provide the feature.

Cross-reference from the `package:http` README (file 22), which states the officially sanctioned alternative:

> "Libraries wishing to add behavior should create a subclass of BaseClient that wraps another Client and adds the desired behavior."

## What this supports / refutes

- SUPPORTS: **`package:http` has no official interceptor support, and the request for it (open since 2017) is closed.** The Dart team's documented extension point is `BaseClient` subclass composition, not an interceptor chain.
- SUPPORTS: **there is no official Dart/Flutter recommendation of a specific HTTP client package.** The architecture recommendations page (file 38) makes strong calls on DI (provider) and navigation (go_router) but — in the content retrieved — makes no equivalent networking-client call. Networking is left to the team.
- REFUTES: any claim that "package:http now has interceptors" — verified false as of the retrieved state.
- CAVEAT (must be stated in any writeup): I could not retrieve the closing rationale. Do not assert *why* it was closed, or that the Dart team has ruled interceptors out permanently. The verifiable facts are: requested 2017, closed, feature absent from the current API surface, README prescribes `BaseClient` wrapping instead.
- PRACTICAL CONSEQUENCE: for an authenticated app, `dio` gives you a first-party interceptor pipeline *including a queued variant* out of the box; `package:http` gives you a decorator pattern and you write the concurrency control yourself. That asymmetry is the strongest single argument for dio in an auth-heavy app.
