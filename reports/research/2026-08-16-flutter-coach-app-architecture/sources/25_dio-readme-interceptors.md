# dio README — Interceptors section (raw source of truth)
- URL: https://raw.githubusercontent.com/cfug/dio/main/dio/README.md
- Retrieved: 2026-08-16
- Type: github (raw README from the maintained dio repo, cfug/dio, `main` branch)
- Credibility (1-5): 5 — this is the package's own documentation as shipped
- Recency: `main` branch as of 2026-08-16; corresponds to dio 5.11.0 line (published 2026-07-25)
- Bias: maintainer-authored; presents dio's design favourably and does not enumerate its own footguns.

## Verbatim quotes

Interceptor basics:

> "For each dio instance, we can add one or more interceptors,
> by which we can intercept requests, responses, and errors
> before they are handled by `then` or `catchError`."

```dart
dio.interceptors.add(
  InterceptorsWrapper(
    onRequest: (RequestOptions options, RequestInterceptorHandler handler) {
      // Do something before request is sent.
      // If you want to resolve the request with custom data,
      // you can resolve a `Response` using `handler.resolve(response)`.
      // If you want to reject the request with a error message,
      // you can reject with a `DioException` using `handler.reject(dioError)`.
      return handler.next(options);
    },
    onResponse: (Response response, ResponseInterceptorHandler handler) {
      // Do something with response data.
      // If you want to reject the request with a error message,
      // you can reject a `DioException` object using `handler.reject(dioError)`.
      return handler.next(response);
    },
    onError: (DioException error, ErrorInterceptorHandler handler) {
      // Do something with response error.
      // If you want to resolve the request with some custom data,
      // you can resolve a `Response` object using `handler.resolve(response)`.
      return handler.next(error);
    },
  ),
);
```

Resolve/reject semantics:

> "In all interceptors, you can interfere with their execution flow.
> If you want to resolve the request/response with some custom data,
> you can call `handler.resolve(Response)`.
> If you want to reject the request/response with a error message,
> you can call `handler.reject(dioError)` ."

**The QueuedInterceptor section, in full and verbatim:**

> "#### QueuedInterceptor
>
> `Interceptor` can be executed concurrently, that is,
> all the requests enter the interceptor at once, rather than executing sequentially.
> However, in some cases we expect that requests enter the interceptor sequentially like #590.
> Therefore, we need to provide a mechanism for sequential access (step by step)
> to interceptors and `QueuedInterceptor` can solve this problem."
>
> "##### Example
>
> Because of security reasons, we need all the requests to set up
> a `csrfToken` in the header, if `csrfToken` does not exist,
> we need to request a csrfToken first, and then perform the network request,
> because the request csrfToken progress is asynchronous,
> so we need to execute this async request in request interceptor.
>
> For the complete code see [here](../example_dart/lib/queued_interceptor_crsftoken.dart)."

Custom interceptors:

> "You can customize interceptor by extending the `Interceptor/QueuedInterceptor` class."

LogInterceptor ordering constraint:

> "**Note:** `LogInterceptor` should always be the last interceptor added,
> otherwise modifications by following interceptors will not be logged."

## What this supports / refutes

- SUPPORTS (this is the core finding for Topic 1): **plain `Interceptor` is explicitly documented as concurrent — "all the requests enter the interceptor at once, rather than executing sequentially."** Any auth interceptor written as a plain `Interceptor`/`InterceptorsWrapper` will therefore be entered by N parallel 401s simultaneously. This is the mechanism behind the refresh-storm bug, stated by the library's own docs.
- SUPPORTS: **`QueuedInterceptor` is dio's first-party answer** — "we need to provide a mechanism for sequential access (step by step) to interceptors and `QueuedInterceptor` can solve this problem."
- SUPPORTS: dio's own docs point at issue **#590** as the motivating case (see file 28).
- REFUTES: **`dio.lock()` / `unlock()` are NOT in this README at all.** Searching the full 30,969-byte README for `lock()`, `unlock`, `requestLock`, `errorLock` returns zero hits. There is no lock/unlock API documented in the dio 5.x line. See file 27 for the source-level confirmation.
- OPERATIONAL DETAIL worth keeping: `LogInterceptor` must be added last. If you add an auth interceptor after it, the Authorization header rewrite will not appear in logs — a real debugging trap when diagnosing 401 storms.
