# pub.dev — `biometric_storage` package registry record (stable release is 2.5 years old)

- URL: https://pub.dev/packages/biometric_storage
- Machine-readable corroboration: https://pub.dev/api/packages/biometric_storage (HTTP 200) and https://pub.dev/api/packages/biometric_storage/score (HTTP 200)
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for version/date/ownership facts — authoritative registry JSON API, not rendered relative dates.
- Recency: latest **stable** published **2024-02-03**; latest **pre-release** published **2025-08-11**.
- Bias: Registry metrics are popularity/packaging signals, not security assurance. The publisher is a small independent shop, not a platform vendor.

## Verbatim / exact registry facts

From `https://pub.dev/api/packages/biometric_storage`:

```
latest version : 5.0.1
published      : 2024-02-03T10:29:45.899563Z
retracted      : False
isDiscontinued : False
replacedBy     : None
total versions : 70
```

Pre-release versions published *after* the latest stable — the package is not dormant, but it is not shipping stable releases either:

```
5.1.0-rc.5    2024-09-01
5.1.1-dev.1   2025-01-16
5.1.1-dev.2   2025-08-11
```

From `https://pub.dev/api/packages/biometric_storage/score`:

```
likeCount          : 287
grantedPoints      : 130 / 160
downloadCount30Days: 31,898
tags               : publisher:codeux.design, is:plugin, is:null-safe,
                     is:darwin-legacy-native-build, is:dart3-compatible
```

Publisher, verbatim from the package page: **`codeux.design` (verified)**.

README description, verbatim from https://raw.githubusercontent.com/authpass/biometric_storage/main/README.md:

> "Encrypted file store, **optionally** secured by biometric lock
> for Android, iOS, MacOS and partial support for Linux, Windows and Web."

> "Meant as a way to store small data in a hardware encrypted fashion. E.g. to
> store passwords, secret keys, etc. but not massive amounts
> of data."

Platform backends, verbatim:

> "* Android: Uses androidx with KeyStore.
> * iOS and MacOS: LocalAuthentication with KeyChain.
> * Linux: Stores values in Keyring using libsecret. (No biometric authentication support).
> * Windows: Uses [wincreds.h to store into read/write into credential store](…).
> * Web: **Warning** Uses unauthenticated, **unencrypted** storage in localStorage."

Android requirement, verbatim:

> "* Android: API Level >= 23 (android/app/build.gradle `minSdkVersion 23`)
> * MainActivity must extend FlutterFragmentActivity"

## What this supports / refutes

- **SUPPORTS**: this is the Flutter package that actually implements the key-binding pattern (proven from source in source 143), and it is the only widely-used one that does.
- **MAINTENANCE RISK — real and quantified.** Latest stable `5.0.1` is dated **2024-02-03**, i.e. ~2 years 6 months before retrieval. `grantedPoints` is **130/160**, notably below `local_auth`'s 160/160. `is:darwin-legacy-native-build` flags an outdated Apple build setup. Adoption is 31.9 k downloads/30 d versus `local_auth`'s 1.19 M — roughly 37× smaller.
- **NOT abandoned, though.** `isDiscontinued: False`, and dev pre-releases continued to 2025-08-11. Characterise it as "slow-moving single-maintainer package", not "dead".
- **REFUTES the Web platform for any sensitive use**: the README's own words are "unauthenticated, **unencrypted** storage in localStorage". If the coach app ever ships a web target, this backend must not hold safeguarding data.
- The `FlutterFragmentActivity` requirement is a concrete integration constraint worth flagging early — it changes the Android host Activity.
