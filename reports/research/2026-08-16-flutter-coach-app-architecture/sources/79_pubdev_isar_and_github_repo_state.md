# isar — pub.dev page + GitHub repo API + commit history (MAINTENANCE EVIDENCE)
- URLs:
  - https://pub.dev/packages/isar
  - https://api.github.com/repos/isar/isar
  - https://api.github.com/repos/isar/isar/commits?per_page=3
  - https://github.com/isar/isar (README)
- Retrieved: 2026-08-16
- Type: package-registry + github (API)
- Credibility (1-5): 5 — publish timestamps and commit dates are machine facts from the registry and the GitHub API.
- Recency: latest stable published **2023-04-25**; last commit **2025-06-14**
- Bias: none on the data. The README prose is the original author's marketing from 2023 and does not reflect current maintenance reality.

## Verbatim quotes

pub.dev:
> **Current Version:** 3.1.0+1
> **Latest Prerelease:** 4.0.0-dev.14
> **Last Published:** 3 years ago
> **Likes:** 2.4k
> **Weekly Downloads:** 4.82k
> **Pub Points:** 130
> **Publisher:** isar.dev (verified publisher)

From `https://pub.dev/api/packages/isar` (`latest`):
> Version: 3.1.0+1
> Published: 2023-04-25T08:06:51.695612Z

From `https://api.github.com/repos/isar/isar`:
> full_name: isar/isar
> stargazers_count: 4,028
> open_issues_count: 185
> archived: false
> disabled: false
> **pushed_at: 2025-06-14T08:12:25Z**
> created_at: 2020-06-10T23:49:33Z
> default_branch: main

Most recent commits (`/commits?per_page=3`):
> Commit 1 — Date: **2025-06-14T08:12:25Z** — "feat(ios): Add privacy manifest file to comply with Apple third-party SDKs requirement..." — JakobLichterfeld
> Commit 2 — Date: 2025-06-01T10:37:45Z — "chore(dart): Format code (#1721)" — Sergiy Voloshyn
> Commit 3 — Date: 2025-05-31T20:12:12Z — "chore(docs): Updated Isar documentation to reflect API changes (#1717)" — Sergiy Voloshyn

README warning, verbatim:
> "⚠️ ISAR V4 IS NOT READY FOR PRODUCTION USE ⚠️ If you want to use Isar in production, please use the stable version 3."

## What this supports / refutes

- **CONFIRMS THE STALLED-MAINTENANCE CLAIM with hard numbers:**
  - Last **stable release: 2023-04-25** — over **3 years** before retrieval.
  - Last **commit of any kind: 2025-06-14** — **~14 months** before retrieval. The repo has been silent for over a year.
  - **185 open issues**, repo not archived (so it looks alive at a glance, but isn't being worked).
- **CONFIRMS "v4 was in beta forever":** the prerelease line has reached **4.0.0-dev.14** and the maintainers' own README still says v4 "IS NOT READY FOR PRODUCTION USE" and directs production users back to v3. A `-dev.14` that never reached stable, with the repo frozen since mid-2025, means **isar v4 will not land**.
- **Weekly downloads have collapsed to 4.82k.** For comparison: drift 1.13M, sqflite 2.72M, objectbox 149k, even the community fork `isar_community` at 77.5k (source 80) — i.e. **the fork now has ~16× the download volume of the original**. That is the clearest possible market signal that users migrated off `isar`.
- Pub points 130 — the lowest of any actively-considered option here except hive (120).
- **VERDICT SUPPORTED: `isar` (original) is ABANDONED.** Do not start new work on it.
