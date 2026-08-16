# Alternatives to flutter_secure_storage — encrypted local stores, maintenance status

- URLs (all pub.dev API, https://pub.dev/api/packages/<name> and /score):
  - https://pub.dev/packages/hive_ce
  - https://pub.dev/packages/sqflite_sqlcipher
  - https://pub.dev/packages/biometric_storage
  - https://pub.dev/packages/sqlcipher_flutter_libs
  - https://pub.dev/packages/drift
  - https://pub.dev/packages/sqlite3
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for version/date/download facts (registry API); 3 for suitability judgements (mine, not the registry's).
- Recency: all figures as of 2026-08-16.
- Bias: none in the numbers.

## Verbatim registry data

| package | latest | published | likes | pub points | downloads/30d |
|---|---|---|---|---|---|
| `flutter_secure_storage` | 11.0.0 | 2026-08-06 | 4474 | 160/160 | 3,561,600 |
| `hive_ce` | 2.19.3 | 2026-02-03 | 562 | 160/160 | 916,258 |
| `drift` | 2.34.3 | 2026-07-27 | 2451 | 160/160 | 1,131,300 |
| `sqflite_sqlcipher` | 3.4.1 | 2026-08-04 | 165 | 150/160 | 70,015 |
| `sqlcipher_flutter_libs` | **0.7.0+eol** | 2026-02-15 | 39 | 145/160 | 63,593 |
| `biometric_storage` | 5.0.1 | **2024-02-03** | 287 | 130/160 | 31,898 |
| `sqlite3` | 3.5.1 | 2026-08-04 | — | — | — |

## Verbatim package descriptions (pubspec `description` field)

`sqlcipher_flutter_libs`:
> "Not used anymore, update to version 3.x of package:sqlite3 instead"

— and its version string is literally `0.7.0+eol`. Homepage points to
`https://github.com/simolus3/sqlite3.dart/tree/main/legacy/sqlcipher_flutter_libs` (note `/legacy/`).
**This package is end-of-life.** Any 2024/2025 guide recommending `sqlcipher_flutter_libs` is stale;
the SQLCipher path now goes through `package:sqlite3` 3.x.

`hive_ce`:
> "Hive Community Edition - A spiritual continuation of Hive v2"

`sqflite_sqlcipher`:
> "Flutter plugin for SQLite, a self-contained, high-reliability, embedded, SQL database engine. (SqlCipher support)"

`biometric_storage`:
> "Secure Storage: Encrypted data store optionally secured by biometric lock with support for iOS, Android, MacOS. Partial support for Linux, Windows and web (localStorage)."

## Maintenance assessment

- **`biometric_storage` — STALE on pub.** Last pub.dev release 2024-02-03 (2.5 years). However the GitHub
  repo `authpass/biometric_storage` was pushed **2026-08-11** with 60 open issues and 198 stars — so it is
  being worked on but not released. Depending on an unreleased-for-2.5-years security package is a risk.
- **`sqlcipher_flutter_libs` — EOL**, self-declared.
- `hive_ce`, `drift`, `sqflite_sqlcipher`, `sqlite3` are all actively released in 2026.

## Suitability for token storage (analysis, clearly labelled as mine)

The critical distinction the brief asks about: **none of these are equivalent substitutes for
Keychain/Keystore.**

- `hive_ce` supports an encrypted box, but you must supply the AES key yourself. That key then has to live
  somewhere — and the only OS-backed place to put it is Keychain/Keystore, i.e. flutter_secure_storage.
  Hive alone does not solve key storage; it relocates it.
- `sqflite_sqlcipher` / `sqlite3`+SQLCipher: same shape. Whole-DB encryption with a passphrase you must
  store or derive. Excellent for **bulk cached domain data** (rosters, sessions, attendance, media
  metadata) that you do not want sitting in plaintext SQLite. Not a token store.
- `biometric_storage`: closest true alternative — it does put items behind Keystore/Keychain with a
  biometric gate. But it is a smaller, less-downloaded, unreleased-since-2024 package, and it inherits
  exactly the same Android Keystore invalidation failure modes documented in source 46. Swapping to it
  does not buy reliability; it buys a smaller community.

**Therefore the practical architecture is layered, not either/or:**
1. `flutter_secure_storage` holds ONLY the small secrets (refresh token, and a random DB key).
2. `hive_ce` (encrypted box) or SQLCipher holds bulk cached data, keyed by the random key from layer 1.
3. Loss of layer 1 → wipe layer 2 and force re-login. This must be a designed, tested path, not a crash.

## On the brief's question: "is storing refresh tokens in secure storage the right call vs short-lived tokens?"

I could NOT find a MASVS/MASTG control that forbids storing a refresh token on device. What the standard
actually says (source 40) is MASVS-STORAGE-1: sensitive data that is stored must be properly protected.
OWASP's own profile examples (source 42) list "access tokens" as an example of
"Moderate/High-risk sensitive data" belonging to the **L2** bucket.

The defensible reading, stated as reasoning rather than as a sourced claim:
- A refresh token in Keychain/Keystore is the normal, accepted pattern and satisfies MASVS-STORAGE-1.
- The real risk reduction comes from **server-side** properties the client cannot provide: short access-token
  TTL, refresh-token rotation with reuse detection, and server-side revocation. Those cost nothing on the
  client and mitigate the exact scenario (extracted token) that no amount of client-side storage hardening
  can prevent.
- Given source 46 (secure storage can silently lose its contents), refresh-token rotation is doubly
  attractive: a "logged out unexpectedly" path has to exist and be tested anyway.

## What this supports / refutes

- REFUTES `sqlcipher_flutter_libs` as a current recommendation — it is EOL by its own description.
- REFUTES treating `hive_ce`/SQLCipher as a *replacement* for secure storage; they are a complement.
- SUPPORTS a two-tier storage design.
- FLAGS `biometric_storage` as a maintenance risk (no pub release since 2024-02-03).
