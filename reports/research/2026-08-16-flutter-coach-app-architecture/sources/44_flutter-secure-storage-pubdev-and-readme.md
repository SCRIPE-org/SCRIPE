# flutter_secure_storage — pub.dev metadata and README (Android config, EncryptedSharedPreferences)

- URL: https://pub.dev/packages/flutter_secure_storage
- Machine-readable: https://pub.dev/api/packages/flutter_secure_storage and https://pub.dev/api/packages/flutter_secure_storage/score
- README raw: https://raw.githubusercontent.com/mogol/flutter_secure_storage/develop/flutter_secure_storage/README.md
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 4 — pub.dev API is authoritative for version/metrics; the README is the maintainer's own claims about their package (self-reported, so treat security claims as claims, not audit results).
- Recency: v11.0.0 published **2026-08-06T09:40:28Z** (10 days before retrieval).
- Bias: maintainer-authored README; incentive to present the package favourably and to downplay migration breakage. Cross-check against source 46 (issue tracker).

## Verbatim metrics (pub.dev API, 2026-08-16)

| Field | Value |
|---|---|
| Latest version | `11.0.0` |
| Published | `2026-08-06T09:40:28.558266Z` |
| Pub points | `160 / 160` |
| Likes | `4474` |
| Downloads (30 days) | `3561600` |
| Publisher tag | `publisher:steenbakker.dev` |
| License | `license:bsd-3-clause` |
| SDK constraint | `>=3.8.0 <4.0.0`, flutter `>=3.19.0` |
| Platforms | android, ios, windows, linux, macos, web |
| GitHub | juliansteenbakker/flutter_secure_storage — 1280 stars, 28 open issues, last push 2026-08-12, `archived: false` |

Release cadence (last 8 versions, verbatim from the API):

```
10.0.0-beta.5   2025-11-27
10.0.0          2025-12-10
10.1.0          2026-05-06
10.2.0          2026-05-11
10.3.0          2026-05-22
10.3.1          2026-05-27
11.0.0-beta.1   2026-06-02
11.0.0          2026-08-06
```

Note: a `12.0.0-beta.1` release PR exists in the tracker (issue/PR #1188, 2026-07-23, "chore(develop): release
flutter_secure_storage 12.0.0-beta.1"), so another major is already in flight.

## Verbatim quotes — the EncryptedSharedPreferences question

Section heading `## Important notice for Android`:

> "Version 10.0.0 introduces a major security update with custom cipher implementations. The deprecated Jetpack Security library's `encryptedSharedPreferences` is no longer recommended."

> "**Key Changes:**
> - New default ciphers: RSA OAEP (key cipher) + AES-GCM (storage cipher)
> - New `AndroidOptions()` and `AndroidOptions.biometric()` constructors
> - Automatic migration from old ciphers via `migrateOnAlgorithmChange` (enabled by default)
> - Minimum Android SDK is now 23 (Android 6.0+)
> - Enhanced biometric authentication with graceful degradation"

Section `#### Migration from Version 9.x`:

> "Version 10 automatically migrates data from older cipher algorithms when `migrateOnAlgorithmChange: true` (enabled by default). If you were using `encryptedSharedPreferences` in version 9, the data will be automatically migrated to the new cipher implementation."

**This is the decisive fact: as of v10.0.0 (2025-12-10), flutter_secure_storage no longer uses Jetpack Security
`EncryptedSharedPreferences` at all.** The `encryptedSharedPreferences: true/false` option from v9.x is gone.

## Verbatim quotes — Android backup (mandatory config)

> "_Note_ By default Android backups data on Google Drive. It can cause exception `java.security.InvalidKeyException: Failed to unwrap key`."

> "You need to:
> - [Disable autobackup](...), [details](...)
> - [Exclude sharedprefs](...) used by `FlutterSecureStorage`, [details](...)"

> "Add the following to your `android/app/src/main/AndroidManifest.xml`:
> ```xml
> <application
>   android:allowBackup="false"
>   ...>
> </application>
> ```"

## Verbatim — the current Android cipher matrix

> | Constructor | Key Cipher | Storage Cipher | Biometric Support | Description |
> | `AndroidOptions()` | RSA/ECB/OAEPWithSHA-256AndMGF1Padding | AES/GCM/NoPadding | No | **Default.** Standard secure storage with RSA OAEP key wrapping. Strong authenticated encryption without biometrics. Recommended for most use cases. |
> | `AndroidOptions.biometric(enforceBiometrics: false)` | AES/GCM/NoPadding | AES/GCM/NoPadding | Optional | KeyStore-based with optional biometric authentication. Gracefully degrades if biometrics unavailable. |
> | `AndroidOptions.biometric(enforceBiometrics: true)` | AES/GCM/NoPadding | AES/GCM/NoPadding | Required | KeyStore-based requiring biometric/PIN authentication. Throws error if device security not available. Requires API 28+ for biometric enforcement. |

Notes on what these mean, verbatim:

> "- **RSA key ciphers** wrap the AES encryption key with RSA. No biometric support.
> - **AES key cipher** stores the key directly in Android KeyStore. Supports optional biometric authentication."

## Verbatim — migration-with-backup (the mitigation)

> "When upgrading between versions that use different encryption algorithms, `flutter_secure_storage` can automatically migrate your data. To protect against data loss during migration (e.g., app crashes), enable backup protection"

```dart
final storage = FlutterSecureStorage(
  aOptions: AndroidOptions(
    migrateWithBackup: true, // Enable crash-resistant migration
  ),
);
```

> "**Default behavior:**
> - `migrateWithBackup: false` (default for backward compatibility)
> - When disabled, automatic migration is turned off to prevent unsafe data loss
> - Enable this option if you want crash-resistant migrations"

> "**When to use:**
> - Recommended for production apps storing critical data (wallet seeds, credentials, etc.)"

## Verbatim — Android biometric requirements

> "**Note:** When `enforceBiometrics: true`, the app will throw an exception if the device has no PIN, pattern, password, or biometric enrolled."

> "> **Note:** On Android 10 (API level 29) and lower, `setAllowedAuthenticators` is unavailable. Device credentials (PIN/pattern/password) are not accepted on these versions — only Class 3 (strong) biometrics work, regardless of the `biometricType` setting."

## Verbatim — iOS/macOS entitlements requirement

> "You also need to add Keychain Sharing as capability to your macOS runner."

> "If you have set your application up to use App Groups then you will need to add the name of the App Group to the `keychain-access-groups` argument above. Failure to do so will result in values appearing to be written successfully but never actually being written at all."

## Verbatim — Web is explicitly experimental

> "Flutter Secure Storage uses an experimental implementation using WebCrypto. Use at your own risk at this time."

> "**It is VERY important that you have HTTP Strict Forward Secrecy enabled and the proper headers applied to your responses or you could be subject to a javascript hijack.**"

## What this supports / refutes

- REFUTES the framing in the research brief ("what does the README say about `EncryptedSharedPreferences`"): as of v10/v11 the package **does not use it any more**. Any guide telling you to set `encryptedSharedPreferences: true` is describing v9.x and is stale.
- SUPPORTS: `android:allowBackup="false"` is a hard requirement of using this package on Android, per the maintainer. Conveniently this is also MASTG-TEST-0216 / 0262 at L1 (source 43) — one change satisfies both.
- SUPPORTS: the package is very actively maintained (8 releases in 9 months, 160/160 pub points, 3.56M downloads/30d).
- CAUTION: high release velocity + a cipher rewrite in v10 is exactly the profile that produces migration data loss. See source 46.
- CAUTION: the Web implementation is self-described as experimental. Do not treat web secure storage as secure.
