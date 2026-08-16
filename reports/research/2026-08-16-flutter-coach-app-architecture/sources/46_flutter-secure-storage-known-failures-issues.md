# flutter_secure_storage — real, currently-open reliability and data-loss issues

- URL: https://github.com/juliansteenbakker/flutter_secure_storage/issues (canonical repo; `mogol/flutter_secure_storage` redirects here)
- Queried via: https://api.github.com/search/issues?q=repo%3Ajuliansteenbakker%2Fflutter_secure_storage+<term>
- Retrieved: 2026-08-16
- Type: github
- Credibility (1-5): 4 — issue titles and bodies are verbatim from the tracker (primary evidence of *reported* failures). Individual reports may be user error; the maintainer has confirmed several by opening sibling issues and fix PRs.
- Recency: repo last pushed 2026-08-12; 28 open issues at retrieval; 1280 stars.
- Bias: issue trackers over-represent failures — nobody files an issue saying it worked. Weigh against 3.56M downloads/30 days.

## CURRENTLY OPEN — silent data loss on upgrade (the headline risk)

**#1225** — open, created 2026-08-07, 3 comments
https://github.com/juliansteenbakker/flutter_secure_storage/issues/1225
> "Add migration path for encryptedSharedPreferences=true (Tink) → 11.x (currently silently wipes stored data, no logcat)"

Body, verbatim:
> "Upgrading `flutter_secure_storage` 9.2.4 → 11.0.0 **silently deletes** all previously stored values when the app was using `AndroidOptions(encryptedSharedPreferences: true)` (the Tink / `EncryptedSharedPreferences` path). After the upgrade, the previously stored values are gone and **no error, warning, or migration message is emitted to logcat** — the data loss is completely silent. New writes after the upgrade are correct; only data written under 9.x is lost."

> "This is a sibling of #1166, but for the `encryptedSharedPreferences: true` (Tink) origin path rather than the `encryptedSharedPreferences: false` custom-cipher path described there. The end result is the same (data wiped), but #1166 at least logs `E/FlutterSecureStorage: … Non-biometric migration failed … All data deleted` because the `:false` path throws a `BadPaddingException`. The `:true` (Tink) path fails **without logging anything**, which is worse for users: there is no indication that anything went wrong."

**#1166** — open, created 2026-06-19
https://github.com/juliansteenbakker/flutter_secure_storage/issues/1166
> "Migration from encryptedSharedPreferences=false to new dependency versions fail and permanently deletes data (even with backup)"

Body, verbatim:
> "We're facing an issue with migrating from `flutter_secure_storage` version 9.2.4 to 10.x.x. When we update our application, the users face an issue in production/development that all data is permanently deleted. We tracked it down to be an issue with `flutter_secure_storage`."

> "We were using the deprecated `encrypedSharedPreferences: false` parameter, but since that is ignored in the new versions; we had to migrate."

**#1079** — open, created 2026-03-23, 4 comments
https://github.com/juliansteenbakker/flutter_secure_storage/issues/1079
> "[Android] v10 Migrator fails to decrypt v9 data saved with AES_GCM_NoPadding"

Body, verbatim (note: reproduced with the maintainer's own example app):
> "I updated `flutter_secure_storage` from version `9.2.4` to `10.0.0+`. After the update, the app crashes completely on Android. The migration process fails to read the old data, which results in a `NullPointerException` when the app tries to access the storage. I successfully reproduced this issue using your official example app."

> "6. The app crashes during migration with `IllegalBlockSizeException` followed by `NullPointerException`."

## CURRENTLY OPEN — biometric keystore invalidation across process boundaries

**#1165** — open, created 2026-06-18
https://github.com/juliansteenbakker/flutter_secure_storage/issues/1165
> "[Android] AEADBadTagException on biometric read after app restart — StorageCipherImplementationAES23 cipher key invalid across process boundaries (Xiaomi/AOSP)"

Body, verbatim:
> "After a successful biometric-authenticated write(), reading the value back in the same process works correctly and without a prompt. However, after restarting the app and calling read(), the biometric prompt appears, authentication succeeds, but then StorageCipherImplementationAES23 throws AEADBadTagException and the read fails."

> "Device: Xiaomi (MIUI / HyperOS) — does NOT reproduce on Samsung"

> "Caused by: android.security.KeyStoreException: Signature/MAC verification failed (internal Keystore code: -30 …"

## CURRENTLY OPEN — other

- **#1164** (2026-06-15) "iOS: `kSecAttrAccessible` used as strict search filter in 0.3.x breaks reads for items with different accessibility level" — directly relevant if you ever change the accessibility setting after shipping.
- **#1138** (2026-05-15) "Keystore key generation failed (on Android TV)"
- **#1104** (2026-04-24) "errSecMissingEntitlement (-34018) on macOS when app is signed with Developer ID (outside App Store) — even with sandbox disabled and usesDataProtectionKeychain: false"
- **#1084** (2026-04-01) "NullPointerException in FlutterSecureStorage.initialize() when Activity is paused - Android 13"

## CLOSED but historically informative (the long tail of Android flakiness)

| # | date | title |
|---|---|---|
| #1158 | 2026-06-02 | "iOS loses access to stored values after update to flutter_secure_storage 10.1.0" |
| #1183 | 2026-07-22 | "fix(darwin): restore access to items written before 0.3.0's SecAccess…" |
| #1147 | 2026-05-23 | "fix: reset stale cipher IV when biometric auth fails or is cancelled" |
| #1115 | 2026-05-06 | "Failed to generate key pair (StorageCipher initialization failed Caused by: android.security.KeyStoreException: Memory allocation failed)" |
| #1069 | 2026-03-06 | "Add crash-resistant migration with backup protection" |
| #1043 | 2026-02-01 | "Migration Failures on Android when updating" |
| #1023 | 2025-12-21 | "[Android] Multiple instances with different sharedPreferencesName share cached preferences, causing cross-namespace data operations" |
| #993 / #992 | 2025-10-09 | "issue on device Android 11" / "issue on Android 11 devices" |
| #972 | 2025-08-14 | "Users reporting Secure Storage contents deleted after updating to encryptedSharedPreferences: true on 9.2.4" |
| #959 | 2025-07-07 | "[BUG] Data not stored properly in flutter_secure_storage: ^10.0.0-beta.4 on some devices" |
| #933 | 2025-05-18 | "BadPaddingException when storing JWT in Flutter Secure Storage on Android" |
| #900 | 2025-03-04 | "EncryptedSharedPreferences initialization failed" |
| #871 | 2025-01-20 | "PlatformException (PlatformException(Exception encountered, read, javax.crypto.BadPaddingException: error:1e000065:Cipher functions:OPENSSL_internal:BAD_DECRYPT" |
| #853 | 2025-01-08 | "v10.0.0-beta2: After Backup+Restore: Read and write fails without throwing exceptions" |
| #810 | 2024-10-28 | "App getting stuck on splash screen due to encrypted shared preference intialization issue" |
| #762 | 2024-07-31 | "iOS: Breaking Change from 9.1.x forward, causing loss of data" |
| #700 | 2024-04-23 | "I suspect a bug where my session keys are deleted and it causes my session to be logged out." |
| #677 | 2024-02-13 | "secure storage is deleted on app upgrade." |
| #541 | 2023-03-25 | "PlatformException (…javax.crypto.BadPaddingException: error:1e000065:Cipher functions:OPENSSL_internal:BAD_DECRYPT" |
| #210 | 2021-02-24 | "Unhandled Exception: PlatformException(Exception encountered, read, javax.crypto.BadPaddingException: error:1e000065:Cipher functions:OPENSSL_internal:BAD_DECRYPT" |
| #206 | 2021-02-15 | "Application crashes since yesterday on android-arm64 • Android 11 (API 30)" |
| #191 | 2020-12-15 | "StorageCipher initialization failed on Android 11 (Pixel 5)" |
| #157 | 2020-09-01 | "[Android] Apps can't open after update security path on android device" |
| #84 | 2019-09-23 | "reading nonexistent key fails on some devices (Android)" |
| #43 | 2019-02-26 | "FlutterSecureStorage.read broken on Android 9.0 Samsung only" |
| #24 | 2018-09-23 | "Bad Decrypt on Read after upgrading" |

Search hit counts (GitHub search API `total_count`, repo-scoped):
`BadPaddingException` = 33, `"Failed to unwrap key"` = 11, `"data loss"` = 10, `KeyStoreException` = 29, `InvalidKeyException` = 13, `Samsung` = 37.

## What this supports / refutes

- CONFIRMS every failure mode the brief asked about, with real issue numbers: data loss after app update
  (#1225, #1166, #677, #762), `javax.crypto.BadPaddingException` (#933, #871, #541, #210, #24),
  keystore key invalidation on biometric/process boundary (#1165, #1147),
  `Failed to unwrap key` (#1043, #810, #157, #43), and OEM-specific breakage (#43 Samsung, #1165 Xiaomi).
- The failure pattern is stable across **eight years** (2018 → 2026) and across three separate crypto
  backends. This is not a one-off regression; it is intrinsic to relying on Android Keystore-wrapped keys
  that can be invalidated by OS backup/restore, lock-screen changes, and OEM keystore quirks.
- REFUTES "flutter_secure_storage is a drop-in solved problem".
- SUPPORTS a specific architectural conclusion: **the app must be able to survive total loss of secure
  storage at any moment** — i.e. treat a decrypt failure as "logged out", not as a crash, and never store
  anything in it that cannot be re-fetched or re-derived.
