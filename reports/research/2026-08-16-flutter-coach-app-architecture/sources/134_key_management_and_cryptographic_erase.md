# Key management and cryptographic erase — flutter_secure_storage, SQLCipher design, Apple Data Protection, NIST SP 800-88

Four sources on the key-management pattern and on crypto-shredding as the purge primitive. Rated separately.

---

## Source A — flutter_secure_storage (pub.dev)

- URL: https://pub.dev/packages/flutter_secure_storage
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — canonical registry.
- Recency: **11.0.0, "Published: 10 days ago"** (approx. 2026-08-06)
- Bias: Maintainer-authored README; registry numbers not author-controlled.

### Verbatim quotes

> Latest Version: 11.0.0
> Published: 10 days ago
> Publisher: steenbakker.dev (verified)
> Likes: 4.4k | Pub Points: 160 | Downloads: 3.56M
> Platform Support: Flutter, Android, iOS, Linux, macOS, Web, Windows

> "A Flutter plugin to securely store sensitive data in a key-value pair format using platform-specific secure storage solutions."

Platform mechanisms:

> "Uses Keychain for iOS/macOS"

and requires "Keychain Sharing as capability" in the entitlements files for both Debug and Release.

Android (paraphrase, NOT verbatim): version 10.0.0 introduced custom cipher implementations replacing the deprecated Jetpack Security library; the default is now "RSA OAEP (key cipher) + AES-GCM (storage cipher)", with optional biometric authentication via the Android KeyStore.

**Critical warning, on Android backup:**

> "By default Android backups data on Google Drive"

which "can cause exception java.security.InvalidKeyException". Users must disable autobackup in AndroidManifest.xml or exclude SharedPreferences.

Web:

> "flutter_secure_storage only works on HTTPS or localhost environments."

Encrypted data stored in LocalStorage "will only work on the same domain" and is "not portable to other browsers".

Explicitly checked and NOT found: the page **does not** state whether stored data survives app uninstallation. (Relevant because iOS Keychain items are known to survive uninstall by default; this page does not confirm or deny it, so it must be tested, not assumed.)

---

## Source B — SQLCipher Design (Zetetic)

- URL: https://www.zetetic.net/sqlcipher/design/
- Retrieved: 2026-08-16
- Type: official-docs (vendor)
- Credibility (1-5): 5 for the cryptographic design of their own product.
- Recency: unknown — no revision date surfaced.
- Bias: Zetetic sells SQLCipher Commercial editions. Incentive to present the design as strong. Note this describes **SQLCipher**, which drift no longer recommends (file 123); it is retained here because the **key-supply and key-derivation semantics carry over conceptually** to the SQLite3MultipleCiphers `pragma key` interface.

### Verbatim quotes

> "a specialized build of the excellent SQLite database that performs transparent and on-the-fly encryption"

Key derivation (paraphrase, NOT verbatim): PBKDF2-HMAC-SHA512 with 256,000 iterations by default; each database gets "a unique random salt in the first 16 bytes of the file".

Keys are supplied through the "PRAGMA KEY" command.

**On raw keys — directly relevant to the key-management pattern:**

> "If use of a passphrase is undesirable, an application may provide raw binary key data (for instance to support vaulted keys, or the use of PKI based key exchange)."

Explicitly checked and NOT found: the design page contains **no statement** about key loss, data recoverability, backdoors, or key-recovery mechanisms. **Do not cite this page as saying "data is unrecoverable if the key is lost" — it does not say that.**

---

## Source C — Apple Platform Security: Data Protection

- URL: https://support.apple.com/guide/security/data-protection-sece8608431d/web
- Retrieved: 2026-08-16
- Type: official-docs (vendor)
- Credibility (1-5): 5 — Apple's own platform security documentation, the authoritative description of iOS data protection.
- Recency: unknown revision date; current published guide.
- Bias: Apple. Incentive to present its security as strong. The mechanism described is well-corroborated and long-standing.

### Verbatim quotes

Effaceable storage is designed to:

> "be quickly erased on demand (by the user with the 'Erase All Content and Settings' option, or by a user or administrator issuing a remote wipe command)"

On the file system key:

> "when a file is opened, the file system key decrypts its metadata, revealing the wrapped per-file key and the protection class"

and this key "is never directly exposed to the Application Processor; the Secure Enclave provides an ephemeral, per-boot version instead."

**The load-bearing quote:**

> "Erasing the key in this manner renders all files cryptographically inaccessible."

---

## Source D — NIST SP 800-88 Rev. 1, Guidelines for Media Sanitization

- URL: https://csrc.nist.gov/pubs/sp/800/88/r1/final
- Retrieved: 2026-08-16
- Type: official-docs (standards body)
- Credibility (1-5): 5 — US federal standards body; the reference document for media sanitization.
- Recency: **Published December 2014. WITHDRAWN 2025-09-26, superseded by SP 800-88 Rev. 2.**
- Bias: None material.

### Verbatim quotes

> **Publication Title:** Guidelines for Media Sanitization
> **Date Published:** December 2014
> **Abstract:** "Media sanitization refers to a process that renders access to target data on the media infeasible for a given level of effort. This guide will assist organizations and system owners in making practical sanitization decisions based on the categorization of confidentiality of their information."
> **Keywords:** media types; mobile devices with storage; **crypto erase**; secure erase; media sanitization; sanitization tools and methods; ensuring confidentiality
> **Revision:** Rev. 1 (Final)
> **Status:** Withdrawn on September 26, 2025, and superseded by SP 800-88 Rev. 2

### FETCH FAILED — what could NOT be verified

The full PDF (https://nvlpubs.nist.gov/nistpubs/specialpublications/nist.sp.800-88r1.pdf) was downloaded but **could not be parsed** (no PDF rendering available in this environment). Therefore:

- The **verbatim definition of "Cryptographic Erase (CE)"** from the document body was **NOT retrieved**.
- The **verbatim passages on flash memory / wear levelling / why overwriting fails to sanitize flash** were **NOT retrieved**.
- The verbatim definitions of Clear and Purge were **NOT retrieved**.

What IS verified from the CSRC landing page: **"crypto erase" is a listed keyword of the publication**, i.e. NIST treats cryptographic erase as an in-scope sanitization technique. Claims beyond that must not be attributed to NIST on the strength of this retrieval.

Additionally **FETCH FAILED (HTTP 403)**: Wei, Grupp, Spada & Swanson, "Reliably Erasing Data from Flash-Based Solid State Drives", USENIX FAST '11 — attempted at three URLs (`usenix.org/legacy/events/fast11/...`, `usenix.org/legacy/event/fast11/...`, and the conference page). The paper's existence, title, authors and venue are confirmed by search results, but **no verbatim text was retrieved**, so the flash/wear-levelling argument is NOT sourced to it here.

---

## What this supports / refutes (all four sources)

### The key-management pattern — PARTIALLY verified

The intended pattern is: *generate a random key once → store it in the OS keystore via `flutter_secure_storage` → use it to open the DB.*

- **Verified components**: `flutter_secure_storage` 11.0.0 is current, actively maintained (published 10 days before retrieval), 160 pub points, 4.4k likes, 3.56M downloads, verified publisher, and it does use iOS/macOS Keychain and Android KeyStore-backed ciphers. SQLCipher's design explicitly supports supplying **raw binary key data** rather than a passphrase, "for instance to support vaulted keys" — which is exactly this pattern, and it lets you skip PBKDF2 stretching of a passphrase you generated randomly anyway.
- **NOT verified**: I did **not** find a single authoritative document that prescribes this end-to-end pattern for drift + encrypted SQLite. It is assembled from (a) SQLCipher's raw-key support and (b) `flutter_secure_storage`'s platform mechanisms. **Label it as a synthesised pattern, not a cited recommendation.**
- **Verified, material risk — Android auto-backup.** `flutter_secure_storage` warns that Android backs data up to Google Drive by default, and drift's own docs separately warn that "uninstalling alone may not remove backed-up database files on Android" (file 124). **Two independent sources, same defect: on Android, both the key material and the encrypted database can be copied off-device by default backup.** Android backup rules must explicitly exclude both. Without that, "purge on logout/revocation" is not achieved.

### "What happens if the key is lost" — REASONED INFERENCE, clearly labelled

**This is inference, not a retrieved claim.** Neither Zetetic's design page nor drift's docs state it. It follows from the mechanism: the database file is encrypted page-by-page under a key derived from (or equal to) the supplied key material; no escrow, recovery blob, or secondary wrapping key exists anywhere in the described design. **Therefore: if the key is lost, the database is unrecoverable, and the app must detect this and wipe-and-re-bootstrap from the server.**

Practical consequences to design for, since key loss is a *routine* event, not an exotic one:
- Android KeyStore keys can be invalidated by biometric enrolment changes, device restore to a new device, or (per the retrieved warning) the `java.security.InvalidKeyException` path from restored backups.
- The app must treat "cannot decrypt local DB" as a **recoverable** state: delete the DB file **and its `-wal`/`-shm` siblings**, regenerate a key, re-bootstrap from the server — never crash-loop.
- **This creates a hard requirement on the outbox**: if the local DB is unreadable, any un-synced outbox operations are gone. A coach could lose a session's unsent data through a routine biometric re-enrolment. This must be an explicit, accepted, and *communicated* product risk — or mitigated by shortening the acceptable outbox drain window.

### Crypto-shredding as the purge primitive — SUPPORTED

- **Apple states the principle directly and authoritatively: "Erasing the key in this manner renders all files cryptographically inaccessible."** Apple's own platform-wide device wipe is implemented as a cryptographic erase of a key held in effaceable storage — *not* as an overwrite of every block. The most security-sensitive wipe operation on the platform is a crypto-erase.
- **NIST lists "crypto erase" as a keyword of its media-sanitization guidance**, confirming it is a recognised sanitization technique in the standards literature (though the verbatim definition was not retrieved).
- Combined with file 133 — where SQLite's own docs document the freelist, FTS shadow-table, WAL-residue and VACUUM-temporary-copy gaps in byte-level deletion — the conclusion follows on primary sources: **destroy the key, then delete the files. Do not rely on erasing bytes.**
- **Concrete purge design for SCRIPE logout/revocation**, in this order:
  1. Delete the key from `flutter_secure_storage` (this is the actual sanitization step; everything after is hygiene).
  2. Close the database cleanly so the final checkpoint runs.
  3. Delete the DB file **and `-wal` and `-shm`**.
  4. Delete any decrypted attachment/media cache written outside the DB — this is outside SQLite's encryption entirely and is a commonly-missed residue channel.
  5. Verify by attempting to reopen; expect failure.
- **Corollary — an argument for per-scope keys.** Because crypto-shredding operates at key granularity, the key hierarchy determines what you can selectively purge. A single DB-wide key means logout is all-or-nothing. If SCRIPE needs to revoke one athlete's or one tenant's data without wiping the coach's whole device, that requires separate keys per scope, decided at v1 — it cannot be retrofitted without re-encrypting.
