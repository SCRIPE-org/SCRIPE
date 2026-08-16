# hive (original) vs hive_ce (Community Edition) — registry + GitHub evidence
- URLs:
  - https://pub.dev/packages/hive
  - https://pub.dev/api/packages/hive
  - https://pub.dev/packages/hive_ce
  - https://pub.dev/api/packages/hive_ce
  - https://github.com/IO-Design-Team/hive_ce
  - https://api.github.com/repos/IO-Design-Team/hive_ce/commits?per_page=3
- Retrieved: 2026-08-16
- Type: package-registry + github (API)
- Credibility (1-5): 5 — publish timestamps and commit dates are machine facts.
- Recency: hive last published **2022-06-30**; hive_ce last published **2026-02-03**, last commit **2026-07-28**
- Bias: none on the data. Note hive_ce's README is the fork maintainer's framing.

## Verbatim quotes

### hive (original)
> **Current Version:** 2.2.3
> **Last Published:** 4 years ago
> **Likes:** 6.2k
> **Downloads:** 1.07M
> **Pub Points:** 120
> **Publisher:** isar.dev (verified publisher)

From `https://pub.dev/api/packages/hive` (`latest`):
> latest.version: 2.2.3
> latest.published: **2022-06-30T20:11:02.623629Z**

README:
> "Hive is a lightweight and blazing fast key-value database written in pure Dart. Inspired by Bitcask."
> "Lightweight and blazing fast key-value database written in pure Dart. Strongly encrypted using AES-256."

A `4.0.0-dev.2` prerelease exists but no stable release since 2.2.3.

### hive_ce (Community Edition)
> **Current Version:** 2.19.3
> **Last Published:** 6 months ago
> **Likes:** 562
> **Downloads:** 916k
> **Pub Points:** 160
> **Publisher:** iodesignteam.com (verified publisher)

From `https://pub.dev/api/packages/hive_ce` (`latest`):
> Version: 2.19.3
> Published: **2026-02-03T10:49:41.565567Z**

Self-description, verbatim:
> "Hive Community Edition - A spiritual continuation of Hive v2"
> "Hive CE is a spiritual continuation of Hive v2 with the following new features:"

GitHub (`IO-Design-Team/hive_ce`): 351 stars, 5 open issues.

Most recent commits:
> Commit 1 — Date: **2026-07-28T15:29:42Z** — "Merge pull request #312 from IO-Design-Team/feature/not_null_assertion" — Rexios
> Commit 2 — Date: 2026-07-28T14:21:34Z — "Cleanup 6" — Rexios
> Commit 3 — Date: 2026-07-28T14:15:39Z — "Cleanup 5" — Rexios

New capabilities hive_ce claims over hive v2 (from README/repo): DevTools extension support, isolate support, automatic type adapter generation, Flutter web WASM support, expanded type ID limits.

## What this supports / refutes

- **CONFIRMS hive v2 is unmaintained.** Hard evidence: last stable publish **2022-06-30**, i.e. **~4 years and 2 months** before retrieval. Pub points 120 — the lowest in the comparison set. Its `4.0.0-dev.2` prerelease never landed.
- **NOTE the shared fate with isar:** hive's publisher is `isar.dev` — the *same author* (simc) who abandoned isar. Sources 79 and 80 establish that abandonment. hive and isar died together, from the same cause. This is one failure, not two independent ones — important when weighing it as evidence.
- **CONFIRMS hive_ce is the maintained successor**, with three converging signals:
  1. **160/160 pub points** (vs hive's 120).
  2. **916k downloads** — approaching the original's 1.07M, meaning migration is well advanced.
  3. **Commits dated 2026-07-28**, ~3 weeks before retrieval, only 5 open issues.
- **PARTIAL CAVEAT, stated honestly:** hive_ce's last *pub.dev publish* was 2026-02-03 ("6 months ago") even though its *git* activity is recent (2026-07-28). Active development, slower release cadence. Not alarming, but it is not the same profile as drift (release 19 days ago + commits today).
- **The name "spiritual continuation" is the fork's own wording** — hive_ce does NOT claim to be an official handover, and I found **no statement from the original hive author** endorsing it or declaring hive dead. The unmaintained conclusion rests on the 4-year publish gap, not on an author declaration.
