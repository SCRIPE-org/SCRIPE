# Drift official documentation — Encryption

- URL: https://raw.githubusercontent.com/simolus3/drift/develop/docs/content/platforms/encryption.md
- Rendered equivalent: https://drift.simonbinder.eu/platforms/encryption/ — **FETCH FAILED** (four attempts, "Command failed with no output"). Content below was retrieved from the docs *source* markdown in the drift repository, `develop` branch, which is what that page is built from.
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — the project's own documentation source, fetched from the canonical repo.
- Recency: `develop` branch as of 2026-08-16. Content references drift 2.32.0 as the pivot version.
- Bias: Maintainer-authored. He recommends his own stack. Note he is candid about caveats here rather than promotional.

## Verbatim quotes

Opening:

> "There are two ways to use drift on encrypted databases.
> The `encrypted_drift` package is similar to `drift_sqflite` and uses a platform plugin written in
> Java.
> Alternatively, you can use the ffi-based implementation with regular `package:drift/native.dart` APIs.
>
> For new apps, we recommend using a `NativeDatabase` with encrypted databases."

### Setup

> "The `sqlite3` package uses build hooks to bundle a version of SQLite with your app.
> It can be configured to bundle [SQLite3MultipleCiphers](https://utelle.github.io/SQLite3MultipleCiphers/)
> instead, which provides encryption support.
> To enable encryption, add this to the pubspec of your pub workspace root (or your app's pubspec if you're
> not using pub workspaces):"

```yaml
hooks:
  user_defines:
    sqlite3:
      source: sqlite3mc
```

> "Previous versions of the `sqlite3` package required a dependency on `sqlcipher_flutter_libs`. That package is no longer necessary
> after upgrading to drift 2.32.0 and can be removed."

### Using

> "SQLite3MultipleCiphers implements the SQLite C API, which means that you can continue to use the `sqlite3` package
> or `package:drift/native.dart` without code changes.
>
> To actually encrypt a database though, you must set an encryption key before using it.
> A good place to do that in drift is the `setup` parameter of `NativeDatabase`, which runs before drift
> is using the database in any way"

### Important notice (drift's own heading)

> "SQLite3MultipleCiphers is a fork of SQLite with added encryption support.
> To ensure you're using the right version in your app, it is recommended that you check for the `cipher`
> pragma at runtime (since that is not provided by upstream SQLite)"

> "Next, add an `assert(_debugCheckHasCipher(database))` before using the database. A suitable place is the
> `setup` parameter to a `NativeDatabase`."

> "If this check reveals that the encrypted variant is not available, check your hook options
> or open an issue on [this repository](https://github.com/simolus3/sqlite3.dart/) for further advice."

### Encrypting existing databases

> "If you have an existing database which you now want to encrypt, there are a few steps to consider.
> First, add hook options to link SQLite3MultipleCiphers as shown in [setup](#setup).
>
> Note however that you can't just apply the `pragma key = ` statement on existing databases!
> To migrate existing databases to encryption, this creates a temporary copy that will be encrypted with [`pragma rekey`]"

### Migrating from SQLCipher to SQLite3MultipleCiphers

> "Previous versions of this page suggested using `sqlcipher_flutter_libs` and custom code to enable
> SQLCipher. Starting from drift version 2.32.0 and version 3.x of the `sqlite3` package, using
> SQLite3MultipleCiphers is much easier.
>
> SQLCipher is no longer supported with a straightforward setup. It is possible to use existing encrypted
> databases with SQLite3MultipleCiphers. To do that, run the following pragmas before `pragma key`
> after upgrading:
>
> 1. `PRAGMA cipher = 'sqlcipher'`
> 2. `PRAGMA legacy = 4`.
>
> Please carefully test that your app supports existing databases after upgrading to SQLite3MultipleCiphers."

### The `encrypted_drift` alternative

> "In addition to the `dart:ffi`-based encrypted executor based on `package:sqlite3`, we also provide
> a version of drift that uses the [sqflite_sqlcipher](https://pub.dev/packages/sqflite_sqlcipher) library
> by [@davidmartos96](https://github.com/davidmartos96)."

Dependency declaration required for it (note: **git URL, not pub-hosted**):

```yaml
dependencies:
  drift: ^{{ versions.drift }}
  encrypted_drift:
   git:
    url: https://github.com/simolus3/drift.git
    path: extras/encryption
```

> "Finally, you can replace `SqfliteQueryExecutor` (or a `NativeDatabase`) with an `EncryptedExecutor`."

> "Some extra steps may have to be taken in your project so that SQLCipher works correctly. For example, the ProGuard configuration on Android for apps built for release."

### From the drift encryption example (`examples/encryption/lib/database.dart`)

Retrieved but returned partly as paraphrase. Confirmed literal fragments:

> "This database needs to run with sqlite3multipleciphers, but that library is not available!"

> `db.execute("pragma key = '$escapedKey'")`

> `db.execute('select count(*) from sqlite_master')`

Paraphrase (NOT verbatim): the passphrase is escaped by replacing single quotes before interpolation into the pragma; the example stores the DB under `getApplicationSupportDirectory()` rather than the documents directory.

## What this supports / refutes

- **Answers the encryption question definitively.** Drift's official 2026 position: **SQLite3MultipleCiphers via `package:sqlite3` build hooks**, on a `NativeDatabase`, for new apps. Not SQLCipher. Not `sqlcipher_flutter_libs`.
- **"SQLCipher is no longer supported with a straightforward setup"** — this is drift's own wording. It closes the "should we use SQLCipher?" question for a greenfield 2026 Flutter app on drift.
- **Supports the P0 control**: drift *itself* instructs you to check the `cipher` pragma at runtime because upstream SQLite does not provide it. This is the maintainer conceding that the failure mode is a silent wrong-library link. Corroborates file 122.
- **Critical operational finding**: `pragma key` **cannot be applied to an existing plaintext database**. Encrypting an already-shipped plaintext DB requires an explicit `pragma rekey` copy-migration. **Implication for SCRIPE: ship the coach app encrypted from v1.** Retrofitting encryption later is a data-migration project with a temporary plaintext copy on disk during the conversion, which is itself a disclosure risk for safeguarding notes.
- **Refutes `encrypted_drift` as the default**: it is not on pub.dev, must be pinned by git URL into the drift monorepo, is Android/iOS/macOS-only via sqflite_sqlcipher, and needs extra ProGuard config for Android release builds. Acceptable as a fallback, not as the primary.
- **Escaping note**: the example escapes single quotes into the pragma string. This is string-interpolated SQL carrying the key. Prefer a raw/hex key form over a passphrase where the API allows it, to avoid quoting semantics in the security-critical path.
