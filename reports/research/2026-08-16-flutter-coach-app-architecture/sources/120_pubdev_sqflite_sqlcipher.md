# sqflite_sqlcipher | Flutter package (pub.dev)

- URL: https://pub.dev/packages/sqflite_sqlcipher
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 4 — canonical registry, but **unverified uploader** (no verified publisher badge), which is a real supply-chain consideration for a package that handles encryption keys.
- Recency: latest version 3.4.1, "Published: 12 days ago" (approx. 2026-08-04)
- Bias: Third-party community fork of sqflite by @davidmartos96. No commercial incentive apparent; also no organisational backing.

## Verbatim quotes

Registry fields as displayed:

> Latest Version: 3.4.1
> Published: 12 days ago
> Likes: 165
> Pub Points: 150
> Downloads: 70k
> Publisher: Unverified uploader
> Platform Support: Android, iOS, macOS
> License: MIT
> Repository: GitHub (davidmartos96/sqflite_sqlcipher)

Description:

> "Flutter plugin for SQLite, a self-contained, high-reliability, embedded, SQL database engine. (SqlCipher support)"

On the API and passphrase:

> "The API is the same as the `sqflite` plugin, only that the `openDatabase` method includes an optional parameter `password`."

## What this supports / refutes

- **Supports**: this package is **alive** — published 12 days before retrieval, 150 pub points, 165 likes. Unlike `sqlcipher_flutter_libs` it has not been EOL'd. It remains the backing library for drift's `encrypted_drift` option (see file 123).
- **Refutes** (as first choice for this project):
  1. **Platform coverage is Android/iOS/macOS only.** No Linux or Windows. If the coach app ever needs desktop, this path does not carry.
  2. **Unverified uploader.** For the package that gates encryption of minors' safeguarding notes, an unverified single-maintainer package is a supply-chain risk that a security review will flag.
  3. **`encrypted_drift` is not on pub.dev at all** — drift's own docs instruct you to depend on it by **git URL** into the drift repo (`path: extras/encryption`, see file 123). A git-pinned, out-of-registry dependency for the encryption layer is materially worse for reproducible builds and vulnerability scanning than a pub-hosted one.
- **Supports (as fallback)**: if the `sqlite3mc` build-hook path proves unworkable on a target platform, this is the documented, still-maintained fallback, and drift explicitly supports it via `EncryptedExecutor`.
- **Note**: the API surface is a `password` string on `openDatabase`. That means the passphrase is handled as a Dart `String` in memory — Dart strings are immutable and cannot be zeroed, so the key material's in-memory lifetime is not controllable. Same limitation applies to the `pragma key = '...'` path.
