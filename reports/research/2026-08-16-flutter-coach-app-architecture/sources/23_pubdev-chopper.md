# pub.dev — chopper (http-based client generator)
- URL: https://pub.dev/packages/chopper
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — registry page; metrics machine-generated
- Recency: version 8.7.0, published 2026-07-15T17:05:31Z (page renders "32 days ago")
- Bias: community package maintained under a personal verified publisher; README is marketing for its own codegen approach.

## Verbatim quotes

> **Current Version:** 8.7.0
> **Published:** 32 days ago
> **Likes:** 914
> **Pub Points:** 160
> **Downloads:** 144k (144,334 / 30 days via pub.dev API)
> **Publisher:** hadrienlejard.io (verified publisher)

Package description (pubspec, via pub.dev API):

> "Chopper is an http client generator using source_gen, inspired by Retrofit"

Page description:

> "Chopper is an http client generator for Dart and Flutter using source_gen and inspired by Retrofit."

pub.dev tags include `is:flutter-favorite`.

## What this supports / refutes

- SUPPORTS: **chopper is alive and maintained** (8.7.0 shipped ~1 month before retrieval, 160/160 pub points) and is a Flutter Favorite.
- SUPPORTS: **chopper is the small-share option.** 144k downloads/30d vs retrofit's 493k and dio's 3.95M. 914 likes vs retrofit's 2,108 and dio's 8,344.
- KEY ARCHITECTURAL FACT: chopper generates a client on top of **`package:http`**, not dio. So adopting chopper inherits `package:http`'s lack of an interceptor pipeline for the underlying transport (chopper has its own request/response interceptor abstraction at the chopper layer, but the transport is `http`). This is the fork in the road: chopper+http vs retrofit+dio.
- REFUTES: choosing chopper "because it's the Flutter-Favorite one" as a decisive argument — Flutter Favorite is a program badge, and go_router/provider/flutter_bloc/riverpod carry it too; it is not a comparative ranking against retrofit.
- CAVEAT: I did **not** verify chopper's interceptor semantics under concurrent 401s from primary sources. No claim should be made that chopper has a queued/single-flight refresh primitive.
