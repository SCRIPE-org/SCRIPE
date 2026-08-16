# fresh_dio / fresh — README + implementation source (the reference single-flight 401 refresh)
- URL: https://raw.githubusercontent.com/felangel/fresh/master/packages/fresh_dio/README.md
  https://raw.githubusercontent.com/felangel/fresh/master/packages/fresh_dio/lib/src/fresh.dart
  https://raw.githubusercontent.com/felangel/fresh/master/packages/fresh/lib/src/fresh.dart
  https://pub.dev/packages/fresh_dio
- Retrieved: 2026-08-16
- Type: github (README + library source) + package-registry
- Credibility (1-5): 5 — production library source by Felix Angelov (`felangel`), author of the bloc library; pub.dev shows 160/160 pub points
- Recency: fresh_dio 0.6.0 published 2026-02-26T19:23:06Z (~5.6 months before retrieval); `master` branch source as of 2026-08-16
- Bias: NOTE — the task brief attributed fresh_dio to Very Good Ventures. The **verified** publisher on pub.dev is `felangel.dev` and the repo is `github.com/felangel/fresh`. Correct the attribution. Author-maintained, so the README markets its own design.

## Verbatim quotes

**pub.dev metadata:**

```
fresh_dio
latest_version: 0.6.0
published: 2026-02-26T19:23:06.962009Z
grantedPoints: 160 / 160
likeCount: 169
downloadCount30Days: 15749
tags: ['publisher:felangel.dev', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']
```

**README — the problem statement, stated better than most blog posts:**

> "Token-based authentication seems simple until you handle the edge cases: tokens expire mid-session, multiple requests fail at the same time triggering duplicate refreshes, refresh tokens get revoked, and you need to route users to login when auth is lost. Fresh handles all of this as a single dio interceptor - no changes to your existing request code required."

**README — features, verbatim:**

> - "**Automatic token refresh** on 401 responses, with automatic request retry"
> - "**Proactive refresh** before requests when the token is expired"
> - "**Single-flight refresh** - concurrent requests share one refresh call instead of triggering multiple"
> - "**`authenticationStatus` stream** for reacting to login/logout events"
> - "**Pluggable `TokenStorage`** - bring your own persistence layer"
> - "**Selective auth** - skip token attachment for specific requests via `isTokenRequired`"

**README — "How It Works", verbatim:**

> "1. **Before each request**: If the token has an `expiresAt` date in the past, it is refreshed proactively.
> 2. **Auth header**: The current token is attached to the request as an `Authorization` header.
> 3. **On 401 response**: The token is refreshed and the request is retried automatically.
> 4. **Concurrent requests**: If multiple requests trigger a refresh simultaneously, only one refresh call is made. The others wait for the result."

**README — on the separate refresh client:**

> "Fresh uses a separate `Dio` instance for the refresh call to avoid an infinite loop (your main Dio has Fresh as interceptor). By default a plain `Dio()` is created - this means it does not share `baseUrl`, headers, or other options from your main Dio."

**README — on not trusting bare 401s:**

> "The default `shouldRefresh` triggers on any 401 response. In practice, a 401 can also come from proxies, CDNs, or misconfigured backends that have nothing to do with your token. Check the response body for a clear indicator instead"

> "// Only refresh when the server explicitly signals an expired token,
> // not on generic 401s from proxies or other middleware."

**README — on refresh-token revocation:**

> "// Throw RevokeTokenException when the refresh token itself is invalid.
> // This clears the stored token and sets authenticationStatus to unauthenticated.
> // Don't rely on status codes alone - check the body for a clear signal."

---

**SOURCE CODE — `packages/fresh_dio/lib/src/fresh.dart` line 39. The base class is dio's queued interceptor:**

```dart
class Fresh<T> extends QueuedInterceptor with FreshMixin<T> {
```

**SOURCE CODE — the cycle-detection assert in `onRequest` (lines 126-147):**

```dart
assert(
  _httpClient.interceptors.every((interceptor) => interceptor != this),
  '''
Cycle Detected!

The Fresh instance was created using an http client 
which already contains the Fresh instance as an interceptor.

This will cause an infinite loop on token refresh.
  
Example:

  ```
  final httpClient = Dio();
  final fresh = Fresh.oAuth2(
    httpClient: httpClient,
    ...
  );
  httpClient.interceptors.add(fresh); // <-- BAD
  ```
''',
);
```

**SOURCE CODE — the staleness marker stamped on every request (lines 173-175):**

```dart
// Store the token used for this request so we can detect if it was
// already refreshed when handling 401 responses
options.extra['_fresh_request_token'] = currentToken;
```

**SOURCE CODE — `packages/fresh/lib/src/fresh.dart` lines 193-216. THIS IS THE CANONICAL SINGLE-FLIGHT IMPLEMENTATION:**

```dart
  Future<T> refreshToken({
    T? tokenUsedForRequest,
  }) async {
    // Check if we already have a different token than what was used for the
    // request. This means another request already refreshed the token.
    if (_token != tokenUsedForRequest) {
      // Token has already been refreshed, return the current token
      if (_token != null) {
        return _token as T;
      }
    }

    // If a refresh is already in progress, await it
    final existingFuture = _refreshFuture;
    if (existingFuture != null) {
      return existingFuture;
    }

    // Start a new refresh - create and store the future immediately
    // before any await to prevent race conditions
    final future = _doRefresh();
    _refreshFuture = future;
    return future;
  }

  Future<T> _doRefresh() async {
    try {
      final refreshedToken = await performTokenRefresh(_token);
      await setToken(refreshedToken);
      return refreshedToken;
    } on RevokeTokenException {
      await clearToken();
      rethrow;
```

## What this supports / refutes

This is the highest-value implementation source for Topic 1, and it independently corroborates dio's own example (file 26).

- SUPPORTS: **the correct fix is a two-layer defence, not one mechanism.** fresh implements *both*:
  1. **Staleness check** — `if (_token != tokenUsedForRequest)` → another request already rotated the token, so return the current one and just retry. This is the same technique as dio's official example (`if (requestedAccessToken == tokenManager.accessToken)`).
  2. **Shared-future single-flight** — `_refreshFuture` is stored and awaited by every other caller. The comment is the subtle part most hand-rolled implementations get wrong: *"create and store the future immediately before any await to prevent race conditions."* If you `await` anything before assigning the future, two callers can both see `null` and both start a refresh.
- SUPPORTS: **`QueuedInterceptor` is the right base class.** `class Fresh<T> extends QueuedInterceptor` — the most credible third-party auth interceptor in the ecosystem builds directly on dio's queued primitive rather than a plain `Interceptor`. Independent confirmation of dio's own recommendation.
- SUPPORTS: **the refresh call must use a separate client**, enforced here by a runtime assert with an explicit "Cycle Detected!" message. Two independent sources (dio example, fresh) treat this as mandatory.
- SUPPORTS: **proactive pre-expiry refresh beats reactive 401 handling.** fresh refreshes in `onRequest` when `expiresAt` has passed (default: within 30s), so in the common case the 401 storm never happens at all. Reactive handling is the safety net, not the primary mechanism.
- SUPPORTS: **do not treat every 401 as "token expired."** README explicitly warns about proxy/CDN 401s and recommends body inspection via `shouldRefresh`. Also recommends body inspection (not status codes) for detecting refresh-token revocation, throwing `RevokeTokenException` to clear state and flip `authenticationStatus` to unauthenticated.
- SUPPORTS: **auth status should drive navigation.** The `authenticationStatus` stream is designed to be listened to for routing to login — this is the natural join point with go_router's `refreshListenable` (file 33).
- REFUTES: the task brief's attribution to Very Good Ventures. Verified publisher is `felangel.dev`; repo is `felangel/fresh`.
- MAINTENANCE RISK, stated plainly: **fresh_dio is small.** 169 likes, 15,749 downloads/30d — roughly 0.4% of dio's download volume. It is well built and recently released (2026-02-26, 160/160 points), but it is a single-author package with a thin user base. The mitigating fact is that its entire mechanism is ~25 lines and fully readable above, so vendoring the pattern is a viable fallback if the package stalls.
