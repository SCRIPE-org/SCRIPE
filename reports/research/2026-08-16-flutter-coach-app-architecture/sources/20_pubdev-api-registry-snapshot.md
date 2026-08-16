# pub.dev official API — exact version + publish-date + score snapshot (all candidate packages)
- URL: https://pub.dev/api/packages/<name> and https://pub.dev/api/packages/<name>/score
- Retrieved: 2026-08-16
- Type: package-registry (official Dart/Flutter package registry JSON API)
- Credibility (1-5): 5 — this is the canonical registry the `pub` tool itself reads. Version strings, ISO-8601 publish timestamps, like counts, pub points and 30-day download counts are machine-generated, not editorial.
- Recency: retrieved live 2026-08-16; `published` fields are exact ISO timestamps
- Bias: none material. pub.dev has a mild incentive to surface healthy packages, but the API returns raw facts, and it will happily report a package that has not shipped in two years.

## Verbatim quotes

Raw values returned by `https://pub.dev/api/packages/<name>` (`latest.version`, `latest.published`, `latest.pubspec.description`) and `https://pub.dev/api/packages/<name>/score` (`grantedPoints`/`maxPoints`, `likeCount`, `downloadCount30Days`, `tags`):

```
=== dio ===
latest_version: 5.11.0
published: 2026-07-25T12:54:21.596057Z
description: A powerful HTTP networking package,
supports Interceptors,
Aborting and canceling a request,
Custom adapters, Transformers, etc.
num_versions: 150
grantedPoints: 160 / 160
likeCount: 8344
downloadCount30Days: 3953993
tags_sample: ['publisher:flutter.cn', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== http ===
latest_version: 1.6.0
published: 2025-11-10T18:27:56.434747Z
description: A composable, multi-platform, Future-based API for HTTP requests.
num_versions: 130
grantedPoints: 160 / 160
likeCount: 8467
downloadCount30Days: 10868118
tags_sample: ['publisher:dart.dev', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== chopper ===
latest_version: 8.7.0
published: 2026-07-15T17:05:31.557410Z
description: Chopper is an http client generator using source_gen, inspired by Retrofit
num_versions: 86
grantedPoints: 160 / 160
likeCount: 914
downloadCount30Days: 144334
tags_sample: ['is:flutter-favorite', 'publisher:hadrienlejard.io', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== retrofit ===
latest_version: 4.10.0
published: 2026-08-13T10:31:31.741421Z
description: retrofit.dart is an dio client generator using source_gen and inspired by Chopper and Retrofit.
num_versions: 63
grantedPoints: 145 / 160
likeCount: 2108
downloadCount30Days: 493134
tags_sample: ['publisher:mings.in', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== fresh_dio ===
latest_version: 0.6.0
published: 2026-02-26T19:23:06.962009Z
description: An http interceptor for token refresh. Fresh is built on top of package:dio and manages authentication tokens transparently.
num_versions: 18
grantedPoints: 160 / 160
likeCount: 169
downloadCount30Days: 15749
tags_sample: ['publisher:felangel.dev', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== dio_smart_retry ===
latest_version: 7.0.1
published: 2024-10-22T03:40:02.981424Z
description: Retry library for Dio and Dio package made with love. By default, the request will be retried only for appropriate retryable http statuses.
num_versions: 16
grantedPoints: 145 / 160
likeCount: 308
downloadCount30Days: 177033
tags_sample: ['publisher:rodion-m.ru', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== go_router ===
latest_version: 17.5.0
published: 2026-08-10T15:53:24.181590Z
description: A declarative router for Flutter based on Navigation 2 supporting deep linking, data-driven routes and more
num_versions: 251
grantedPoints: 150 / 160
likeCount: 5765
downloadCount30Days: 3724260
tags_sample: ['is:flutter-favorite', 'publisher:flutter.dev', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== auto_route ===
latest_version: 11.1.0
published: 2025-12-16T17:41:04.571709Z
description: AutoRoute is a declarative routing solution, where everything needed for navigation is automatically generated for you.
num_versions: 150
grantedPoints: 150 / 160
likeCount: 3406
downloadCount30Days: 332357
tags_sample: ['publisher:codeness.ly', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== get_it ===
latest_version: 9.2.1
published: 2026-02-20T00:30:44.678929Z
description: Simple direct Service Locator that allows to decouple the interface from a concrete implementation and  to access the concrete implementation from everywhere in your App"
num_versions: 89
grantedPoints: 150 / 160
likeCount: 4715
downloadCount30Days: 1922633
tags_sample: ['publisher:flutter-it.dev', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== injectable ===
latest_version: 3.0.0
published: 2026-04-20T12:08:05.213971Z
description: Injectable is a convenient code generator for get_it. Inspired by Angular DI, Guice DI and inject.dart.
num_versions: 54
grantedPoints: 160 / 160
likeCount: 1451
downloadCount30Days: 311919
tags_sample: ['publisher:codeness.ly', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== go_router_builder ===
latest_version: 4.4.0
published: 2026-07-21T22:57:20.177378Z
description: A builder that supports generated strongly-typed route helpers for package:go_router
num_versions: 78
grantedPoints: 150 / 160
likeCount: 298
downloadCount30Days: 281585
tags_sample: ['publisher:flutter.dev', 'is:null-safe', 'is:dart3-compatible']

=== provider ===
grantedPoints: 150 / 160
likeCount: 10996
downloadCount30Days: 1087308
tags_sample: ['is:flutter-favorite', 'publisher:dash-overflow.net', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== flutter_bloc ===
grantedPoints: 160 / 160
likeCount: 8066
downloadCount30Days: 1809958
tags_sample: ['is:flutter-favorite', 'publisher:bloclibrary.dev', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']

=== hooks_riverpod ===
grantedPoints: 150 / 160
likeCount: 931
downloadCount30Days: 432372
tags_sample: ['publisher:dash-overflow.net', 'is:null-safe', 'is:dart3-compatible']

=== riverpod ===
grantedPoints: 160 / 160
likeCount: 4020
downloadCount30Days: 2852999
tags_sample: ['is:flutter-favorite', 'publisher:dash-overflow.net', 'is:null-safe', 'is:wasm-ready', 'is:dart3-compatible']
```

The dio pub.dev HTML page (https://pub.dev/packages/dio) additionally renders the description as:

> "A powerful HTTP networking package, supports Interceptors, Aborting and canceling a request, Custom adapters, Transformers, etc."

## What this supports / refutes

- SUPPORTS: **dio is actively maintained and dominant among Flutter-facing HTTP clients** — 5.11.0 published 2026-07-25, 160/160 pub points, 8,344 likes, 3.95M downloads/30d.
- SUPPORTS: **`package:http` is the volume leader by raw downloads (10.87M/30d) but ships slowly** — 1.6.0 last published 2025-11-10, i.e. ~9 months before retrieval. It is the only candidate published by the first-party `dart.dev` publisher.
- SUPPORTS: **`dio_smart_retry` is effectively stale** — 7.0.1 published 2024-10-22, ~22 months before retrieval, and only 145/160 pub points. Not formally discontinued, but no release in nearly two years.
- SUPPORTS: **retrofit is the most actively released codegen client** (4.10.0 on 2026-08-13, three days before retrieval) and has ~3.4x chopper's downloads (493k vs 144k/30d).
- SUPPORTS: **chopper carries the `is:flutter-favorite` tag; retrofit does not.** Chopper is `http`-based; retrofit is dio-based.
- SUPPORTS: **go_router is published by the first-party `flutter.dev` publisher, carries `is:flutter-favorite`, and out-downloads auto_route ~11x** (3.72M vs 332k/30d).
- SUPPORTS: **auto_route's release cadence lags** — 11.1.0 published 2025-12-16, ~8 months before retrieval, vs go_router 17.5.0 six days before retrieval.
- SUPPORTS: **get_it is the most-downloaded standalone DI/service-locator package (1.92M/30d, 4,715 likes)**, with injectable at 312k/30d — i.e. roughly one in six get_it consumers adds injectable codegen.
- SUPPORTS: **`provider` still has the highest like count of any DI-capable package (10,996)** and 1.09M downloads/30d, consistent with it being the officially recommended DI mechanism (see files 37, 38).
- REFUTES: any claim that go_router_builder is niche/unused — 281,585 downloads/30d against go_router's 3.72M means roughly 7.6% attach rate, low but not trivial; only 298 likes.
- CAVEAT: `likeCount` and `downloadCount30Days` are popularity signals, not quality signals, and download counts include CI and mirror traffic.
