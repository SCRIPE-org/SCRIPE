# dio_smart_retry — maintenance status
- URL: https://pub.dev/packages/dio_smart_retry and https://api.github.com/repos/rodion-m/dio_smart_retry
- Retrieved: 2026-08-16
- Type: package-registry + github (API)
- Credibility (1-5): 5 — registry metadata and GitHub repo metadata, both machine-generated
- Recency: latest release 7.0.1 published 2024-10-22T03:40:02Z; last push to default branch 2024-12-02T08:31:49Z
- Bias: none — raw metadata.

## Verbatim quotes

pub.dev page:

> **Current Version:** 7.0.1
> **Published:** 22 months ago
> **Likes:** 308
> **Pub Points:** 145
> **Downloads:** 177k
> **Publisher:** rodion-m.ru (verified publisher)
> **Deprecation/Discontinuation Notice:** None detected

Package description (pubspec, via pub.dev API):

> "Retry library for Dio and Dio package made with love. By default, the request will be retried only for appropriate retryable http statuses."

pub.dev API `latest.published`:

```
dio_smart_retry
latest_version: 7.0.1
published: 2024-10-22T03:40:02.981424Z
num_versions: 16
grantedPoints: 145 / 160
likeCount: 308
downloadCount30Days: 177033
```

GitHub repo metadata (`api.github.com/repos/rodion-m/dio_smart_retry`):

```
stars: 104  open_issues: 10  pushed_at: 2024-12-02T08:31:49Z  archived: False
```

## What this supports / refutes

- SUPPORTS: **`dio_smart_retry` is dormant, not dead.** No release in ~22 months (2024-10-22 → 2026-08-16), no push in ~20 months (2024-12-02), 10 open issues, not archived, not marked discontinued on pub.dev.
- SUPPORTS: it still works well enough that 177k downloads/30d continue — but 145/160 pub points suggests it is failing some current pub.dev checks (likely SDK/dependency currency; I did not retrieve the specific deductions, so no claim about which).
- REFUTES: describing it as "abandoned" in the formal sense — pub.dev shows no discontinued flag and GitHub shows `archived: False`.
- RISK CALL for a production coach app: a retry interceptor that has not been touched in ~20 months, sitting on the auth-critical path next to a dio version that has shipped many releases since, is a dependency-rot liability. Retry-with-backoff for idempotent GETs is roughly 40 lines of `Interceptor`; taking a stale third-party dependency for it is a poor trade. If it is adopted, pin it and own the fork risk consciously.
- IMPORTANT SCOPE NOTE: retry-on-transient-failure and refresh-on-401 are **different** concerns. `dio_smart_retry` does not solve the concurrent-401 refresh race, and stacking a blind retry interceptor under an auth interceptor can *amplify* a refresh storm (each retry re-enters the auth path). Order and interaction of these two interceptors must be deliberate.
