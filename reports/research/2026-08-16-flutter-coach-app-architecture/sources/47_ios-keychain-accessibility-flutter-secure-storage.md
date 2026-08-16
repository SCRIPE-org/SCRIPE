# iOS Keychain accessibility in flutter_secure_storage — KeychainAccessibility enum (authoritative source)

- URL: https://raw.githubusercontent.com/mogol/flutter_secure_storage/develop/flutter_secure_storage/lib/options/apple_options.dart
- Apple reference cited by the package: https://developer.apple.com/documentation/security/ksecattraccessible?language=objc
- Retrieved: 2026-08-16
- Type: package source (github)
- Credibility (1-5): 5 for what the package does — this is the code, not documentation about the code.
- Recency: `develop` branch, package v11.0.0 era.
- Bias: none — source code.

## Why the source and not the README

**The README's descriptions of the accessibility values are wrong.** The README says:

> "`first_unlock_this_device`: Allows access to secure values only after the device is unlocked for the first time since installation on this device."

That is not what the attribute means. The dartdoc in `apple_options.dart` is correct and matches Apple's
`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly` semantics. **Trust the source, not the README.**

## Verbatim — the full enum, from apple_options.dart

> ```dart
> /// KeyChain accessibility attributes as defined here:
> /// https://developer.apple.com/documentation/security/ksecattraccessible?language=objc
> enum KeychainAccessibility {
>   /// The data in the keychain can only be accessed when the device
>   /// is unlocked. Only available if a passcode is set on the device.
>   /// Items with this attribute do not migrate to a new device.
>   passcode,
>
>   /// The data in the keychain item can be accessed only while the
>   /// device is unlocked by the user.
>   unlocked,
>
>   /// The data in the keychain item can be accessed only while the
>   /// device is unlocked by the user.
>   /// Items with this attribute do not migrate to a new device.
>   unlocked_this_device,
>
>   /// The data in the keychain item cannot be accessed after a
>   /// restart until the device has been unlocked once by the user.
>   first_unlock,
>
>   /// The data in the keychain item cannot be accessed after a
>   /// restart until the device has been unlocked once by the user.
>   /// Items with this attribute do not migrate to a new device.
>   first_unlock_this_device,
> }
> ```

Five values exist — the README documents only three. `passcode` and `unlocked_this_device` are undocumented
in the README but present in the API.

## Verbatim — the DEFAULT

> ```dart
> const AppleOptions({
>   this.accountName = AppleOptions.defaultAccountName,
>   this.groupId,
>   this.accessibility = KeychainAccessibility.unlocked,
>   this.synchronizable = false,
>   ...
> ```

**Default is `KeychainAccessibility.unlocked`** (= `kSecAttrAccessibleWhenUnlocked`), and
**`synchronizable = false`** (no iCloud Keychain sync).

This default is a real functional trap: with `unlocked`, a token **cannot be read while the device is
locked**. Any background fetch, push-triggered sync, background token refresh, or `BGAppRefreshTask`
that runs on a locked device will fail to read the token.

## Verbatim — the mapping to Apple attribute names

> ```dart
> /// `kSecAttrAccessible`: **Shared**.
> /// Defines the accessibility level of the keychain item. Controls when the
> /// item is accessible
> /// (e.g., when the device is unlocked or after first unlock).
> final KeychainAccessibility? accessibility;
> ```

> ```dart
> /// `kSecAttrSynchronizable`: **Shared**.
> /// Indicates whether the keychain item should be synchronized with iCloud.
> /// `true` enables synchronization, `false` disables it.
> final bool synchronizable;
> ```

## Secure Enclave support (v11-era feature)

> ```dart
> /// When true, opts into Secure Enclave–backed protection on iOS/macOS.
> ///
> /// Behavior:
> /// - Data is encrypted with a per-item AES key that is wrapped by an
> ///   Enclave-backed private key. Access is gated by [accessControlFlags]
> ///   (e.g. Face ID/Touch ID/passcode via `userPresence`).
> /// - If the device or simulator does not support Secure Enclave or unwrap
> ///   fails, the plugin gracefully falls back to standard Keychain storage
> ///   using your configured [accessControlFlags].
> /// - iCloud Keychain sync (synchronizable) is ignored when using Enclave
> ///   since keys are device-bound.
> final bool useSecureEnclave;
> ```

Note the **silent fallback**: `useSecureEnclave: true` does not guarantee Enclave protection; it degrades
to ordinary Keychain storage without telling you.

`AccessControlFlag` values available: `devicePasscode`, `biometryAny`, `biometryCurrentSet`,
`userPresence`, `watch`, `or`, `and`, `applicationPassword`, `privateKeyUsage`.

## ANSWER to the brief's question

> "what is the correct accessibility level for a token that must survive reboot but not be backed up?"

**`KeychainAccessibility.first_unlock_this_device`** — verbatim justification from the enum's own dartdoc:

> "The data in the keychain item cannot be accessed after a restart until the device has been unlocked once by the user. Items with this attribute do not migrate to a new device."

The two clauses map exactly onto the two requirements:
- "cannot be accessed after a restart until the device has been unlocked once" → it **does** survive reboot,
  becoming readable after the user's first unlock (so background work after a reboot-and-unlock works).
- "do not migrate to a new device" → the `ThisDeviceOnly` suffix, which is what excludes the item from
  encrypted iTunes/Finder backups and from device-to-device transfer.

Recommended write:
```dart
const IOSOptions(
  accessibility: KeychainAccessibility.first_unlock_this_device,
  synchronizable: false,
)
```

## Caveat you must plan for

Open issue **#1164** (2026-06-15) — "iOS: `kSecAttrAccessible` used as strict search filter in 0.3.x breaks
reads for items with different accessibility level". Changing the accessibility value **after** items have
been written can make previously-written items unreadable, because the attribute is used as a *search*
predicate, not just a write attribute. Pick the accessibility level before first ship and do not change it.

## What this supports / refutes

- SUPPORTS the brief's hypothesis that `first_unlock_this_device` is the right choice — and gives the exact
  enum member name and the verbatim reason.
- REFUTES the package README as a reliable reference for these values; it materially misdescribes
  `first_unlock_this_device` and omits two of the five enum values.
- FLAGS a default (`unlocked`) that will silently break background token refresh on a locked device.
