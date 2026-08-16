# dio source — `dio/lib/src/interceptor.dart` (QueuedInterceptor semantics; lock/unlock absence)
- URL: https://raw.githubusercontent.com/cfug/dio/main/dio/lib/src/interceptor.dart
  (plus https://raw.githubusercontent.com/cfug/dio/main/dio/lib/src/dio.dart, .../dio_mixin.dart, and https://api.github.com/repos/cfug/dio/contents/dio/lib/src?ref=main)
- Retrieved: 2026-08-16
- Type: github (library source code, `main` branch)
- Credibility (1-5): 5 — this is the implementation, not documentation about the implementation
- Recency: `main` as of 2026-08-16 (dio 5.11.0 line); file is 20,493 bytes
- Bias: none — source code. Doc comments are maintainer-authored but describe actual behavior.

## Verbatim quotes

`Interceptor` class doc comment (line 234-246):

```dart
/// [Interceptor] helps to deal with [RequestOptions], [Response],
/// and [DioException] during the lifecycle of a request
/// before it reaches users.
///
/// Interceptors are called once per request and response,
/// that means redirects aren't triggering interceptors.
///
/// See also:
///  - [InterceptorsWrapper], the helper class to create [Interceptor]s.
///  - [QueuedInterceptor], resolves interceptors as a task in the queue.
///  - [QueuedInterceptorsWrapper],
///    the helper class to create [QueuedInterceptor]s.
class Interceptor {
```

**`QueuedInterceptor` class doc comment (line 488-496) — the critical caveat:**

```dart
/// [Interceptor] in queue.
///
/// `onRequest`, `onResponse`, and `onError` are processed in separate queues
/// when running concurrent requests. These queues run in parallel,
/// new requests can be initiated before previous have been completed.
class QueuedInterceptor extends Interceptor {
  final _requestQueue = _TaskQueue<RequestOptions, RequestInterceptorHandler>();
  final _responseQueue = _TaskQueue<Response, ResponseInterceptorHandler>();
  final _errorQueue = _TaskQueue<DioException, ErrorInterceptorHandler>();
```

The queue primitive itself:

```dart
class _TaskQueue<T, V extends _BaseHandler> {
  final queue = Queue<_InterceptorParams<T, V>>();
  bool processing = false;
}
```

`Interceptors` collection doc:

```dart
/// A Queue-Model list for [Interceptor]s.
///
/// Interceptors will be executed with FIFO.
class Interceptors extends ListMixin<Interceptor> {
```

`QueuedInterceptorsWrapper` exists at line 668:

```dart
class QueuedInterceptorsWrapper extends QueuedInterceptor
```

**Lock/unlock evidence (negative result, verified):**
- `grep -n -i "lock" dio/lib/src/interceptor.dart` → **only** the matches for `QueuedInterceptorsWrapper` / `QueuedInterceptor` identifiers; **no** `lock()`, `unlock()`, `requestLock`, `responseLock`, `errorLock`.
- `grep -n -i "lock" dio/lib/src/dio.dart` → **zero matches** (10,713 bytes).
- `grep -n -i "lock" dio/lib/src/dio_mixin.dart` → **zero matches** (25,414 bytes).
- `https://raw.githubusercontent.com/cfug/dio/main/dio/lib/src/lock.dart` → **HTTP 404**.
- Full file listing of `dio/lib/src` on `main` (GitHub contents API):
  `['adapter.dart', 'adapters', 'cancel_token.dart', 'compute', 'dio.dart', 'dio', 'dio_exception.dart', 'dio_mixin.dart', 'form_data.dart', 'headers.dart', 'interceptor.dart', 'interceptors', 'multipart_file.dart', 'multipart_file', 'options.dart', 'parameter.dart', 'progress_stream', 'redirect_record.dart', 'response.dart', 'response', 'transformer.dart', 'transformers', 'utils.dart']`
  — no `lock.dart`.
- The only occurrence of the lock API anywhere in `dio/CHANGELOG.md` (15,918 bytes) is a 2020 bugfix line under version `## 3.0.10 2020.8.7`:
  > "1. fix #877 'dio.interceptors.errorLock.lock()'"

## What this supports / refutes

- SUPPORTS, and this is the sharpest caveat in the whole networking topic: **`QueuedInterceptor` does not serialize whole requests.** Verbatim: *"`onRequest`, `onResponse`, and `onError` are processed in separate queues when running concurrent requests. These queues run in parallel, new requests can be initiated before previous have been completed."* Three independent `_TaskQueue`s. So `QueuedInterceptor` guarantees that your `onError` bodies run one at a time — it does **not** stop new requests from being sent with the stale token while a refresh is in flight. That is precisely why dio's own example (file 26) still needs an explicit token-comparison guard, and why a naive "just use QueuedInterceptor" answer is incomplete.
- SUPPORTS: `QueuedInterceptorsWrapper` is a real, current class in dio 5.x — safe to build on.
- SUPPORTS: **`dio.lock()` / `interceptors.requestLock.lock()` is gone, not merely deprecated.** There is no `lock.dart`, no lock identifier in `dio.dart`, `dio_mixin.dart`, or `interceptor.dart`, and the only CHANGELOG mention dates to dio 3.0.10 in August 2020. Any tutorial or internal doc telling you to call `dio.lock()` is describing dio 3.x/4.x and will not compile against dio 5.11.0.
- SUPPORTS: "Interceptors are called once per request and response, that means redirects aren't triggering interceptors" — relevant if the backend 302s to a login page instead of returning 401.
- REFUTES: any design that assumes adding `QueuedInterceptor` alone gives you a request-level mutex.
- NOT VERIFIED: the exact dio version in which the lock API was removed. The 5.0.0 CHANGELOG "Breaking Changes" section (retrieved in full) does **not** mention it, so the removal likely happened in the 4.x line. Do not state a removal version.
