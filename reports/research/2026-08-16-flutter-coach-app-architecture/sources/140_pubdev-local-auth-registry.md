# pub.dev — `local_auth` package registry record

- URL: https://pub.dev/packages/local_auth
- Machine-readable corroboration: https://pub.dev/api/packages/local_auth (HTTP 200) and https://pub.dev/api/packages/local_auth/score (HTTP 200)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for version/date/ownership facts — this is the authoritative Dart package registry, and figures below come from its JSON API rather than from rendered relative dates ("38 days ago").
- Recency: latest version published **2026-07-09**.
- Bias: Registry metrics (likes, pub points) are partly popularity signals, not security signals. High pub points measure packaging conformance (docs, null-safety, platform support), **not** cryptographic soundness.

## Verbatim / exact registry facts

From `https://pub.dev/api/packages/local_auth`:

```
latest version : 3.0.2
published      : 2026-07-09T14:20:36.444883Z
retracted      : False
isDiscontinued : False
replacedBy     : None
total versions : 62
```

Preceding releases (version, publish date):

```
2.3.0  2024-08-06
3.0.0  2025-10-16
3.0.1  2026-02-25
3.0.2  2026-07-09
```

From `https://pub.dev/api/packages/local_auth/score`:

```
likeCount          : 3369
grantedPoints      : 160 / 160
downloadCount30Days: 1,191,222
tags               : publisher:flutter.dev, is:plugin, is:null-safe,
                     is:swiftpm-plugin, is:built-in-kotlin, is:dart3-compatible
```

Publisher, verbatim from the package page: **`flutter.dev` (verified publisher)**. License: BSD-3-Clause.

Package description as rendered on the page, reported by retrieval:

> provides "local, on-device authentication" supporting biometrics, passcode, PIN, or pattern across Android (SDK 24+), iOS (13.0+), macOS (10.15+), and Windows (10+).

## What this supports / refutes

- **SUPPORTS**: `local_auth` is first-party (`publisher:flutter.dev`), actively maintained (released 2026-07-09, ~5 weeks before retrieval), perfect pub score 160/160, and very widely used (1.19 M downloads/30 d, 3,369 likes). There is no maintenance risk in adopting it.
- **DOES NOT SUPPORT using it as a security boundary.** `grantedPoints: 160/160` is a packaging-quality score. Nothing in the registry record asserts cryptographic binding. See source 141 for the README's actual (absent) security guidance and source 139 for why an event-bound boolean fails MASTG-TEST-0327.
- Version-planning fact: the package went 2.x → 3.0.0 on 2025-10-16, so any pinning decision should target the 3.x line.
