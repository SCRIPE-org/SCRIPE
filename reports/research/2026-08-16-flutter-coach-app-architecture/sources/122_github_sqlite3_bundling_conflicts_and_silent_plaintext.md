# GitHub issues: sqlite3 bundling conflicts and the silent-plaintext failure mode

- URL: https://github.com/simolus3/drift/issues/3702
- Additional URLs retrieved:
  - https://github.com/simolus3/sqlite3.dart/issues/302
  - https://github.com/simolus3/drift/issues/1230
- Retrieved: 2026-08-16
- Type: github
- Credibility (1-5): 4 — first-hand bug reports on the maintainer's own trackers, with reproducible compiler output. Individual reporters may misdiagnose; the quoted compiler error text is objective.
- Recency: unknown exact dates (issue timestamps not captured in the retrieved text). Issue #1230 is clearly historical (moor-era naming). Issue #302 references Flutter 3.29.3, iOS 18.4, sqlcipher_flutter_libs 0.6.6, sqlite3 2.7.5 — i.e. the sqlite3 **2.x** era, now superseded.
- Bias: Issue trackers over-represent failures; they are not a base rate. Use them for *failure-mode identification*, not for frequency estimates.

## Verbatim quotes

### drift issue #3702 — "drift_flutter and sqlite3_flutter_libs"

The Xcode compilation error reported when using drift_flutter together with sqlcipher_flutter_libs:

> "'Sqlite3FlutterLibsPlugin' has different definitions in different modules; first difference is definition in module 'sqlcipher_flutter_libs.Sqlite3FlutterLibsPlugin'"

Paraphrase (NOT verbatim): `drift_flutter` depended on `sqlite3_flutter_libs`, which conflicted with `sqlcipher_flutter_libs` (the then-recommended encryption solution per drift's documentation). Both packages contained the same plugin class, producing duplicate definitions that prevented the iOS build.

### sqlite3.dart issue #302 — "Issues opening a database using SQLCipher"

Reporter's environment: Flutter 3.29.3, iOS 18.4, sqlcipher_flutter_libs 0.6.6, sqlite3 2.7.5. After setting `PRAGMA key`, cipher version detection succeeded ("4.8.0 community") but `SELECT count(*) as cnt FROM sqlite_master;` returned 0, while the same file opened correctly in the sqlcipher CLI (4.6.1) and DataGrip.

The critical quote about the failure mode:

> "the pragma used to encrypt databases just fails silently with regular sqlite3 (meaning that we'd accidentally use plaintext databases)."

### drift issue #1230 — "iOS Database not encrypted"

Reporter followed the then-current docs (add `sqlcipher_flutter_libs`, `PRAGMA key`, `setupSqlcipher`). Android failed with dynamic library loading errors; iOS reported no errors at all, but:

> "when I access the database file. I can read everything"

> "Is my iOS database even encrypted at this point?"

Explicitly checked and NOT found: the retrieved page for #1230 contained **no maintainer response** explaining the root cause. Do not attribute a maintainer diagnosis to this issue.

## What this supports / refutes

- **Supports — this is the single most important security finding in this file.** The dominant failure mode of SQLite encryption in Flutter is **silent degradation to plaintext**, not a crash. `PRAGMA key` against an unencrypted SQLite build is an unrecognised pragma; SQLite ignores unknown pragmas rather than erroring. The app runs, writes succeed, tests pass — and the safeguarding notes are on disk in cleartext.
- **Supports**: the historical symbol-collision class was real and produced hard iOS build failures when two packages each vendored a `Sqlite3FlutterLibsPlugin`.
- **Supports**: this is exactly why drift's current docs make a runtime `cipher` pragma check a documented requirement rather than a nicety (see file 123).
- **Refutes (scope)**: these are **sqlite3 2.x-era** reports. On the 3.x build-hook architecture the two-plugin collision no longer applies (see file 121). Do not carry the *collision* risk forward; DO carry the *silent-plaintext* risk forward, because that one is a property of SQLite's pragma semantics, not of the packaging.
- **P0-grade control derived from this**: an automated test must assert, on a real device build, that (a) the `cipher` pragma is present, and (b) the on-disk file header is not the plaintext `SQLite format 3\0` magic string. Without (b) the check is trusting the same layer it is testing.
