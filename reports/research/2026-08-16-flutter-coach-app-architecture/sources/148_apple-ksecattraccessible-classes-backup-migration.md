# Apple Developer — `kSecAttrAccessible*` keychain accessibility classes and what `ThisDeviceOnly` means for backup/restore

- URLs (canonical human-readable):
  - https://developer.apple.com/documentation/security/ksecattraccessiblewhenunlocked
  - https://developer.apple.com/documentation/security/ksecattraccessiblewhenunlockedthisdeviceonly
  - https://developer.apple.com/documentation/security/ksecattraccessibleafterfirstunlock
  - https://developer.apple.com/documentation/security/ksecattraccessibleafterfirstunlockthisdeviceonly
  - https://developer.apple.com/documentation/security/ksecattraccessiblewhenpasscodesetthisdeviceonly
- Machine-readable retrieval path actually used (all HTTP 200): `https://developer.apple.com/tutorials/data/documentation/security/<constant>.json`
- Retrieved: 2026-08-16
- Type: official-docs (platform vendor)
- Credibility (1-5): 5 — Apple's own API reference data, retrieved from Apple's servers.
- Recency: unknown (no publication date exposed for these symbols).
- Bias: Platform vendor. Incentive is API-contract accuracy.

## Verbatim quotes

**`kSecAttrAccessibleWhenUnlocked`**

> Abstract: "The data in the keychain item can be accessed only while the device is unlocked by the user."
> Discussion: "This is recommended for items that need to be accessible only while the application is in the foreground. Items with this attribute migrate to a new device when using encrypted backups.This is the default value for keychain items added without explicitly setting an accessibility constant."

**`kSecAttrAccessibleWhenUnlockedThisDeviceOnly`**

> Abstract: "The data in the keychain item can be accessed only while the device is unlocked by the user."
> Discussion: "This is recommended for items that need to be accessible only while the application is in the foreground. Items with this attribute do not migrate to a new device. Thus, after restoring from a backup of a different device, these items will not be present."

**`kSecAttrAccessibleAfterFirstUnlock`**

> Abstract: "The data in the keychain item cannot be accessed after a restart until the device has been unlocked once by the user."
> Discussion: "After the first unlock, the data remains accessible until the next restart. This is recommended for items that need to be accessed by background applications. Items with this attribute migrate to a new device when using encrypted backups."

**`kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly`**

> Abstract: "The data in the keychain item cannot be accessed after a restart until the device has been unlocked once by the user."
> Discussion: "After the first unlock, the data remains accessible until the next restart. This is recommended for items that need to be accessed by background applications. Items with this attribute do not migrate to a new device. Thus, after restoring from a backup of a different device, these items will not be present."

**`kSecAttrAccessibleWhenPasscodeSetThisDeviceOnly`**

> Abstract: "The data in the keychain can only be accessed when the device is unlocked. Only available if a passcode is set on the device."
> Discussion: "This is recommended for items that only need to be accessible while the application is in the foreground. Items with this attribute never migrate to a new device. After a backup is restored to a new device, these items are missing. No items can be stored in this class on devices without a passcode. Disabling the device passcode causes all items in this class to be deleted."

## Comparison table (assembled strictly from the quotes above)

| Constant | Readable when | Migrates to a new device? |
|---|---|---|
| `WhenUnlocked` (default) | device unlocked | yes, "when using encrypted backups" |
| `WhenUnlockedThisDeviceOnly` | device unlocked | **no** — "do not migrate to a new device" |
| `AfterFirstUnlock` | after first unlock since restart | yes, "when using encrypted backups" |
| `AfterFirstUnlockThisDeviceOnly` | after first unlock since restart | **no** — "do not migrate to a new device" |
| `WhenPasscodeSetThisDeviceOnly` | device unlocked, passcode required | **never** — plus deleted if passcode disabled |

## What this supports / refutes

- **ANSWERS the `AfterFirstUnlockThisDeviceOnly` vs `WhenUnlockedThisDeviceOnly` question exactly.** The two differ **only** in *when* the item is readable, not in migration behaviour — both carry the identical sentence "Items with this attribute do not migrate to a new device."
  - `WhenUnlockedThisDeviceOnly` — unreadable while the device is locked. Strictest. Correct when the app never needs the key in the background.
  - `AfterFirstUnlockThisDeviceOnly` — readable once the user has unlocked at least once since boot, including while subsequently locked. Apple's stated use case: "items that need to be accessed by background applications."
  - **Design consequence:** if the coach app performs background sync, `WhenUnlockedThisDeviceOnly` will fail to read the key whenever the phone is locked. That is a functional constraint, not a preference.
- **DEFINES `ThisDeviceOnly` authoritatively:** it means the item is excluded from device-to-device migration — "after restoring from a backup of a different device, these items will not be present." This is the iOS mechanism that makes a keychain-held DB key non-transferable, and it is stated in Apple's own text (unlike the Android equivalent, which I could only infer — see source 145).
- **SUPPORTS crypto-shredding on iOS**: a DB key in a `ThisDeviceOnly` class cannot ride a backup to another device, so a restored backup of the encrypted DB is ciphertext without a key.
- **FLAGS A MANDATORY RE-BOOTSTRAP TRIGGER**: for `WhenPasscodeSetThisDeviceOnly`, "Disabling the device passcode causes all items in this class to be deleted." A coach turning off their passcode silently destroys the key. Since `biometric_storage` uses exactly this class (source 143), the app **must** treat "key missing" as a normal, expected state and re-bootstrap.
- **REFUTES the default**: `kSecAttrAccessibleWhenUnlocked` is the default when no constant is set, and it **migrates via encrypted backups**. Any keychain write for safeguarding data that omits an explicit accessibility constant is a migration leak by default.
