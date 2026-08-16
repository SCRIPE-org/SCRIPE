# drift — CHANGELOG (web stability) + live GitHub commit activity
- URLs:
  - https://pub.dev/packages/drift/changelog
  - https://api.github.com/repos/simolus3/drift/commits?per_page=3
- Retrieved: 2026-08-16
- Type: package-registry (changelog) + github (API)
- Credibility (1-5): 5 — GitHub API commit timestamps are machine facts, not prose.
- Recency: **most recent commit dated 2026-08-16** — the day of retrieval
- Bias: none on the commit data.

## Verbatim quotes

Top changelog entries:
> **2.34.3:** "Web: Use navigator locks around OPFS access to avoid file locking issues."
> **2.34.2:** "Web: Flush IndexedDB writes after statements, making writes more reliable."
> **2.34.1:** "Fix reads queued in a `MultiExecutor` connection pool being resumed in the wrong zone once an executor became available."

Web support status, from the changelog history:
> Web support was declared stable as of version 2.9.0: "Drift web support is now stable! By using a `WasmDatabase.open` factory...you can run a drift database in modern browsers!"
> Version 2.20.0 marked the legacy `package:drift/web.dart` as deprecated, directing users toward `package:drift/wasm.dart` for modern web support.

Live commit activity from the GitHub API (`simolus3/drift`):
> Commit 1 — Date: 2026-08-16T19:25:07Z — "drift3: Migrate query extensions" — Simon Binder
> Commit 2 — Date: 2026-08-16T18:49:07Z — "Update tool: Migrate imports" — Simon Binder
> Commit 3 — Date: 2026-08-16T18:10:16Z — "Fix source code tests" — Simon Binder

## What this supports / refutes

- **DECISIVE EVIDENCE OF ACTIVE MAINTENANCE.** Three commits on the retrieval date itself (2026-08-16). Combined with a stable release 19 days earlier, drift is unambiguously alive. This is the strongest maintenance signal in the entire local-database comparison set.
- **CONFIRMS WEB/WASM SUPPORT IS STABLE, not experimental** — declared stable at 2.9.0, and the two most recent patch releases (2.34.2, 2.34.3) are *web reliability fixes* touching OPFS and IndexedDB. That means web is not merely nominally supported; it is receiving active correctness work.
- CONFIRMS the modern web entry point is `package:drift/wasm.dart`; `package:drift/web.dart` is deprecated since 2.20.0. Any guidance referencing `drift/web.dart` is stale.
- **FORWARD-LOOKING RISK FLAG:** commit 1 is titled **"drift3: Migrate query extensions"**. There is in-progress work on a **drift 3.0**. The published changelog does *not* yet announce drift 3.0 or its breaking changes. So a major version with unknown migration cost is being developed. This is a real planning consideration, and I could not find published drift 3.0 breaking-change notes — see "could not verify".
- Reinforces the single-maintainer observation from source 77: all three most recent commits are authored by Simon Binder.
