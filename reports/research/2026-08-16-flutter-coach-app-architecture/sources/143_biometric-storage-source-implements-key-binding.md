# `biometric_storage` native source — VERIFIED: it does implement the OS key-binding pattern on both platforms

- URLs (all HTTP 200):
  - https://raw.githubusercontent.com/authpass/biometric_storage/main/android/src/main/kotlin/design/codeux/biometric_storage/CryptographyManager.kt
  - https://raw.githubusercontent.com/authpass/biometric_storage/main/android/src/main/kotlin/design/codeux/biometric_storage/BiometricStoragePlugin.kt
  - https://raw.githubusercontent.com/authpass/biometric_storage/main/macos/Classes/BiometricStorageImpl.swift (12441 bytes)
- File inventory retrieved from https://api.github.com/repos/authpass/biometric_storage/git/trees/main?recursive=1
- Retrieved: 2026-08-16
- Type: github (primary source code)
- Credibility (1-5): 5 — this is the shipped implementation itself, not a claim about it. Read directly rather than inferred from the README.
- Recency: `main` branch as of 2026-08-16 (note: latest *stable* pub release is 5.0.1 / 2024-02-03, so `main` may be ahead of the released artifact).
- Bias: None — source code. Caveat: I read `main`, not the exact 5.0.1 tag, so treat as "the pattern the project implements", not "byte-for-byte what 5.0.1 ships".

## Verbatim quotes — Android

`CryptographyManager.kt`, key generation, verbatim:

```kotlin
        val paramsBuilder = KeyGenParameterSpec.Builder(
            realKeyName,
            KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT
        )
        paramsBuilder.apply {
            setBlockModes(ENCRYPTION_BLOCK_MODE)
            setEncryptionPaddings(ENCRYPTION_PADDING)
            setKeySize(KEY_SIZE)
            setUserAuthenticationRequired(true)
            configure()
        }
```

`BiometricStoragePlugin.kt`, the authenticate call, verbatim:

```kotlin
        if (cipher == null || options.androidAuthenticationValidityDuration != null) {
            // if androidAuthenticationValidityDuration is not null we can't use a CryptoObject
            logger.debug { "Authenticating without cipher. ${options.androidAuthenticationValidityDuration}" }
            prompt.authenticate(promptBuilder.build())
        } else {
            prompt.authenticate(promptBuilder.build(), BiometricPrompt.CryptoObject(cipher))
        }
```

Authenticator selection, verbatim:

```kotlin
        if (biometricOnly) {
            …
            promptBuilder
                .setAllowedAuthenticators(BIOMETRIC_STRONG)
                .setNegativeButtonText(promptInfo.negativeButton)
        } else {
            promptBuilder.setAllowedAuthenticators(DEVICE_CREDENTIAL or BIOMETRIC_STRONG)
        }
```

Invalidation handling — the plugin imports and catches the exception, verbatim:

```kotlin
import android.security.keystore.KeyPermanentlyInvalidatedException
…
                } catch (e: KeyPermanentlyInvalidatedException) {
```

## Verbatim quotes — Darwin (macOS impl; iOS impl mirrors it)

`macos/Classes/BiometricStorageImpl.swift`, verbatim fragments:

```swift
      query[kSecAttrAccessControl as String] = access
…
        accessControlFlags =  .biometryCurrentSet
…
      accessControlFlags = .userPresence
…
    guard let access = SecAccessControlCreateWithFlags(
…
      kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly,
```

A commented-out alternative is present in the file, verbatim:

```swift
//      access = SecAccessControlCreateWithFlags(nil,
//                                               kSecAttrAccessibleWhenUnlockedThisDeviceOnly,
```

## What this supports / refutes

- **CONFIRMS the answer to "does `biometric_storage` implement the key-binding pattern?" — YES, on both platforms.**
  - Android: generates an AES key in `AndroidKeyStore` with `setUserAuthenticationRequired(true)`, and passes the resulting `Cipher` to `BiometricPrompt` wrapped in a `CryptoObject`. That is precisely the crypto-bound pattern OWASP MASTG-TEST-0327 / MASTG-BEST-0036 require (source 139).
  - Darwin: uses `SecAccessControlCreateWithFlags` with `kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly` and either `.biometryCurrentSet` or `.userPresence`. `.biometryCurrentSet` is the iOS analogue of Android's `setInvalidatedByBiometricEnrollment(true)` (source 147).
  - It catches `KeyPermanentlyInvalidatedException`, i.e. it anticipates the invalidation case rather than crashing on it.
- **IDENTIFIES A REAL FOOTGUN IN THE PACKAGE'S OWN API.** The comment `// if androidAuthenticationValidityDuration is not null we can't use a CryptoObject` means: **setting `androidAuthenticationValidityDuration` silently downgrades the app from crypto-bound to event-bound authentication** — the exact failing condition of MASTG-TEST-0327. If we adopt this package, `androidAuthenticationValidityDuration` must be left null and that must be enforced in review, because the downgrade is invisible at the Dart call site.
- **REFUTES the README as a sufficient source.** The README describes backends only ("Uses androidx with KeyStore") and documents none of `setUserAuthenticationRequired`, `CryptoObject`, `kSecAccessControl`, or the validity-duration downgrade. All of the above had to be read from source.
- Note `kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly` is the strictest accessibility class: never migrates to a new device, and **all items are deleted if the user disables the device passcode** (source 148). That is a deliberate, correct choice for safeguarding data — and a re-bootstrap trigger the app must handle.
