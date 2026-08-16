# Android Jetpack Security (androidx.security:security-crypto) — ALL APIs deprecated

- URL: https://developer.android.com/jetpack/androidx/releases/security
- Retrieved: 2026-08-16
- Type: official-docs (Google / Android platform vendor)
- Credibility (1-5): 5 — this is the library's own release-notes page maintained by the AndroidX team.
- Recency: deprecation first appears in **1.1.0-alpha07 (April 9, 2025)**; carried through **1.1.0-beta01 (June 4, 2025)**, **1.1.0-rc01 (July 2, 2025)** and the stable **1.1.0 (July 30, 2025)**.
- Bias: Google has an incentive to steer developers onto newer platform APIs, but a deprecation notice on its own library is about as unambiguous as primary sources get.

## Verbatim quote

Under **API Changes** for `androidx.security:security-crypto:1.1.0` (and repeated verbatim in
1.1.0-alpha07, 1.1.0-beta01 and 1.1.0-rc01):

> "Deprecated all APIs in favour of existing platform APIs and direct use of Android Keystore."

That is the entirety of the guidance Google gives. Note what it does **not** say: it names no
drop-in replacement class, provides no migration code, and does not name Jetpack DataStore.

## Scope of the deprecation

`androidx.security:security-crypto` is the artifact that contains:
- `androidx.security.crypto.EncryptedSharedPreferences`
- `androidx.security.crypto.EncryptedFile`
- `androidx.security.crypto.MasterKey` / `MasterKeys`

"All APIs" therefore covers `EncryptedSharedPreferences` and `EncryptedFile`.

## FETCH NOTE

I did **not** find a Google-authored page that names a specific successor to `EncryptedSharedPreferences`.
The commonly repeated "use DataStore + Tink" recommendation appears in third-party blog posts
(ProAndroidDev, Medium — see below), **not** in Google's own release notes. Treat "DataStore + Tink" as
community consensus, not as an official Android recommendation. The only official guidance retrieved is
the sentence quoted above.

Secondary/community sources located but NOT treated as authoritative:
- https://proandroiddev.com/securing-the-future-navigating-the-deprecation-of-encrypted-shared-preferences-91ce3c20ae8d (Ed Holloway-George)
- https://github.com/ed-george/encrypted-shared-preferences — described in search results as "An updated fork of the AndroidX Crypto library (also known as JetSec) for on-going EncryptedSharedPreferences and EncryptedFile support post-deprecation"
- https://proandroiddev.com/goodbye-encryptedsharedpreferences-a-2026-migration-guide-4b819b4a537a

## What this supports / refutes

- SUPPORTS the brief's premise: yes, `EncryptedSharedPreferences` is genuinely deprecated, by Google, in a
  stable release (1.1.0, 2025-07-30). This is not a rumour.
- **Consequence for flutter_secure_storage: already handled.** The package dropped Jetpack Security in
  v10.0.0 (2025-12-10) and now talks to Android Keystore directly with RSA-OAEP key wrapping + AES-GCM —
  which is precisely what Google's notice tells you to do ("direct use of Android Keystore"). See source 44.
- REFUTES any claim that a Flutter app on flutter_secure_storage ≥10 is still exposed to the
  Jetpack Security deprecation. It is not. Apps pinned to flutter_secure_storage 9.x **are**.
- The migration *away* from Jetpack Security is exactly the code path that is currently losing user data.
  See source 46, issue #1225.
