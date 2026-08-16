# dio official example — `queued_interceptor_crsftoken.dart` (concurrent-401 token refresh, first-party)
- URL: https://raw.githubusercontent.com/cfug/dio/main/example_dart/lib/queued_interceptor_crsftoken.dart
- Retrieved: 2026-08-16
- Type: github (first-party example code in the dio repository, `main` branch)
- Credibility (1-5): 5 — this is dio's own reference implementation, linked directly from the README's QueuedInterceptor section
- Recency: `main` branch as of 2026-08-16
- Bias: maintainer-authored demo; simplified for a demo server (httpbun.com) and not a hardened production implementation.

## Verbatim quotes

The whole file is the canonical dio answer to the concurrent-401 problem. The load-bearing parts, verbatim:

```dart
dio.interceptors.add(
  QueuedInterceptorsWrapper(
    onRequest: (requestOptions, handler) {
      ...
      // In case, you have 'refresh_token' and needs to refresh your 'access_token',
      // request a new 'access_token' and update from here.

      if (tokenManager.accessToken != null) {
        requestOptions.headers['Authorization'] =
            'Bearer ${tokenManager.accessToken}';
      }

      return handler.next(requestOptions);
    },
```

The error path — **this is the actual single-flight guard**:

```dart
    onError: (error, handler) async {
      final statusCode = error.response?.statusCode;
      ...
      // This example only handles the '401' status code,
      // The more complex scenario should handle more status codes e.g. '403', '404', etc.
      if (statusCode != 401) {
        return handler.resolve(error.response!);
      }

      // To prevent repeated requests to the 'Authentication Server'
      // to update our 'access_token' with parallel requests,
      // we need to compare with the previously requested 'access_token'.
      final requestedAccessToken =
          error.requestOptions.headers['Authorization'];
      if (requestedAccessToken == tokenManager.accessToken) {
        final tokenRefreshDio = Dio()
          ..options.baseUrl = 'https://httpbun.com';

        final response = await tokenRefreshDio.post(
          '/mix/s=201/b64=${base64.encode(
            jsonEncode(AuthenticationServer.generate()).codeUnits,
          )}',
        );
        tokenRefreshDio.close();

        // Treat codes other than 2XX as rejected.
        if (response.statusCode == null || response.statusCode! ~/ 100 != 2) {
          return handler.reject(error);
        }

        final body = jsonDecode(response.data) as Map<String, Object?>;
        if (!body.containsKey('access_token')) {
          return handler.reject(error);
        }

        final token = body['access_token'] as String;
        tokenManager.setAccessToken(token, error.requestOptions.hashCode);
      }

      /// The authorization has been resolved so and try again with the request.
      final retried = await dio.fetch(
        error.requestOptions
          ..path = '/mix/s=200'
          ..headers = {
            'Authorization': 'Bearer ${tokenManager.accessToken}',
          },
      );

      // Treat codes other than 2XX as rejected.
      if (retried.statusCode == null || retried.statusCode! ~/ 100 != 2) {
        return handler.reject(error);
      }

      return handler.resolve(error.response!);
    },
  ),
);
```

The example deliberately fires parallel failing requests to exercise the race:

```dart
await Future.wait([
  dio.post('/mix/s=401'),
  dio.post('/mix/s=401'),
  dio.post('/mix/s=200'),
]);
```

And the refresh call uses a **separate `Dio` instance**:

```dart
final tokenRefreshDio = Dio()
  ..options.baseUrl = 'https://httpbun.com';
```

## What this supports / refutes

This is the highest-value single source for Topic 1. It establishes, from the library authors themselves, the complete shape of the shippable fix:

1. **Use `QueuedInterceptorsWrapper`, not `InterceptorsWrapper`.** The error queue serializes 401 handling so the second and third failures are processed after the first one finishes.
2. **Serialization alone is NOT sufficient — you still need a staleness check.** Verbatim: *"To prevent repeated requests to the 'Authentication Server' to update our 'access_token' with parallel requests, we need to compare with the previously requested 'access_token'."* The guard is `if (requestedAccessToken == tokenManager.accessToken)` — i.e. only refresh if the token that failed is still the current token. Requests 2 and 3, which failed with the *old* token, see that the token has already been rotated and skip the refresh entirely, going straight to retry. **This is the single-flight condition**, and it is what defeats refresh-token rotation invalidation.
3. **The refresh call must go through a separate `Dio` instance** that does not carry the auth interceptor — otherwise a 401 on the refresh endpoint recurses infinitely.
4. **Non-2xx on refresh must `handler.reject(error)`**, not retry — otherwise a revoked refresh token produces an infinite retry loop.

- SUPPORTS: the "compare-the-token" pattern as first-party-endorsed, not folklore.
- REFUTES: the common blog claim that `QueuedInterceptor` alone fixes the race. dio's own example adds an explicit token-comparison guard on top of the queue, which would be redundant if the queue were sufficient. (See also file 27: dio's source says the request/response/error queues are *separate and run in parallel*.)
- CAVEAT: this example is a demo. It hardcodes `/mix/s=200` paths, uses in-memory static token state, has no persistence, no `RevokeTokenException` equivalent, and no proactive pre-expiry refresh. It is a correct skeleton, not production code.
