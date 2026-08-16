# sqflite, objectbox, realm — pub.dev pages + API timestamps
- URLs:
  - https://pub.dev/packages/sqflite + https://pub.dev/api/packages/sqflite
  - https://pub.dev/packages/objectbox + https://pub.dev/api/packages/objectbox
  - https://pub.dev/packages/realm + https://pub.dev/api/packages/realm
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — registry facts. The realm deprecation notice is a first-party vendor statement on the package page.
- Recency: sqflite **2026-06-02**; objectbox **2026-05-20**; realm **2025-09-24**
- Bias: READMEs are vendor prose. objectbox's is commercial marketing.

## Verbatim quotes

### sqflite
> **Current Version:** 2.4.3
> **Last Published:** "Published 2 months ago"
> **Likes:** 5.56k
> **Downloads:** 2.72M
> **Pub Points:** 160
> **Publisher:** tekartik.com (verified publisher)
> **Platform Support:** "Android," "iOS," and "macOS"
> README: "SQLite plugin for Flutter. Supports iOS, Android and MacOS."

API (`latest`):
> Version: 2.4.3 — Published: 2026-06-02T10:26:01.716210Z

### objectbox
> **Current Version:** 5.3.2
> **Last Published:** 2 months ago
> **Likes:** 1.58k
> **Downloads:** 149k (weekly)
> **Pub Points:** 160
> **Publisher:** objectbox.io (verified publisher)
> **Platform Support:** Android, iOS, Linux, macOS, Windows

README first paragraph:
> "The ObjectBox Flutter database is a great choice for managing Dart objects in cross-platform and AI-driven applications. Its advanced vector search empowers on-device AI for a variety of applications, including RAG AI, generative AI, and similarity searches."

API (`latest`):
> Version: 5.3.2 — Published: 2026-05-20T05:36:00.661934Z

### realm — DEPRECATED
> **Version:** 20.2.0
> **Published:** 10 months ago
> **Likes:** 719
> **Downloads:** 16.5k weekly
> **Pub Points:** 150
> **Publisher:** realm.io (verified publisher)

Deprecation notice on the package page, verbatim:
> "We announced the deprecation of Atlas Device Sync + Realm SDKs in September 2024."

> Users are directed to documentation on SDK deprecation and device sync deprecation. For versions without sync features, version 20 or the community branch is recommended.

API (`latest`):
> Version: 20.2.0 — Published: 2025-09-24T14:54:07.342888Z

## What this supports / refutes

- **sqflite = MAINTAINED but limited.** 160 pub points, published 2026-06-02, 2.72M downloads (the highest of any local DB here). **BUT the pub.dev platform badge lists only Android, iOS, macOS** — no Windows, Linux, or web in the core package. Desktop/web require the separate `sqflite_common_ffi` / `sqflite_common_ffi_web` packages (see source 83, where Flutter's own docs say the web one is "experimental"). If the app must run on web or Windows, plain sqflite is not sufficient on its own; drift is.
- **objectbox = MAINTAINED, commercially backed.** 160 pub points, published 2026-05-20, company publisher (`objectbox.io`). Platform badge covers all five native platforms but **NOT web**. Adoption is modest (149k) and its current marketing emphasis has shifted to vector search / on-device AI, which is not a persistence-layer concern for most apps. Also note: it is a commercial product, so sync/enterprise features sit behind a vendor relationship.
- **realm = DEPRECATED, DO NOT ADOPT.** This is a first-party vendor statement on the package's own pub.dev page: deprecation of Atlas Device Sync + Realm SDKs was announced in **September 2024**. Last publish 2025-09-24 — ~11 months before retrieval. 16.5k weekly downloads (near-total collapse). The primary reason teams chose Realm (device sync) is the exact thing being withdrawn.
- Combined ranking on maintenance evidence alone: **drift > sqflite ≈ objectbox > hive_ce > isar_community >> hive ≈ isar ≈ realm**.
