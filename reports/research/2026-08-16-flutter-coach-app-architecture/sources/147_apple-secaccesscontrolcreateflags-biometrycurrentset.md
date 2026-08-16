# Apple Developer — `SecAccessControlCreateFlags`: `biometryCurrentSet` vs `biometryAny` vs `userPresence`

- URLs (canonical human-readable):
  - https://developer.apple.com/documentation/security/secaccesscontrolcreateflags
  - https://developer.apple.com/documentation/security/secaccesscontrolcreateflags/biometrycurrentset
  - https://developer.apple.com/documentation/security/secaccesscontrolcreateflags/biometryany
  - https://developer.apple.com/documentation/security/secaccesscontrolcreateflags/userpresence
- Machine-readable retrieval path actually used (all HTTP 200): `https://developer.apple.com/tutorials/data/documentation/security/secaccesscontrolcreateflags[/<flag>].json` — this is the JSON that Apple's own docs site renders from, used because the HTML page is JS-driven and its body does not survive markdown conversion.
- Retrieved: 2026-08-16
- Type: official-docs (platform vendor)
- Credibility (1-5): 5 — Apple's own API reference data, retrieved from Apple's servers.
- Recency: unknown (Apple's docs JSON carries no publication date for these symbols).
- Bias: Platform vendor. Incentive is API-contract accuracy.

## Verbatim quotes

**`SecAccessControlCreateFlags`** (the type):

> Abstract: "Access control constants that dictate how a keychain item may be used."
> Discussion: "Use these flags with the function, or as the value associated with the key in a keychain item's attribute dictionary, to control keychain item accessibility."

**`biometryCurrentSet`**:

> Abstract: "Constraint to access an item with Touch ID for currently enrolled fingers, or from Face ID with the currently enrolled user."
> Discussion: "Touch ID must be available and enrolled with at least one finger, or Face ID available and enrolled. The item is invalidated if fingers are added or removed for Touch ID, or if the user re-enrolls for Face ID."

**`biometryAny`**:

> Abstract: "Constraint to access an item with Touch ID for any enrolled fingers, or Face ID."
> Discussion: "Touch ID must be available and enrolled with at least one finger, or Face ID must be available and enrolled. The item is still accessible by Touch ID if fingers are added or removed, or by Face ID if the user is re-enrolled."

**`userPresence`**:

> Abstract: "Constraint to access an item with either biometry or passcode."
> Discussion: "Biometry doesn't have to be available or enrolled. The item is still accessible by Touch ID even if fingers are added or removed, or by Face ID if the user is re-enrolled."

(Note: Apple's rendered discussion for `userPresence` ends "This option is equivalent to specifying , , and ." — the referenced symbol names are link nodes that carry no text in the JSON, so the enumerated list is not recoverable from this retrieval. Recorded as-is rather than guessed.)

## What this supports / refutes

- **SUPPORTS the iOS half of the key-binding pattern the brief described**, with exact flag semantics:
  - **`biometryCurrentSet` is the iOS analogue of Android's `setInvalidatedByBiometricEnrollment(true)`.** Apple's words: "The item is invalidated if fingers are added or removed for Touch ID, or if the user re-enrolls for Face ID."
  - **`biometryAny` is the weak option** — it explicitly survives enrolment changes ("still accessible by Touch ID if fingers are added or removed"), which is precisely the attack MASTG-TEST-0328 describes (source 146).
  - **`userPresence` is weaker still for this purpose**: it accepts passcode as an alternative and survives re-enrolment. It is the right flag for convenience, the wrong flag for defending against an attacker who knows the PIN.
- **SUPPORTS the design choice**: for youth-safeguarding data, `biometryCurrentSet` is the flag that matches the threat model, and it is what `biometric_storage` selects in its biometric path (source 143).
- **SUPPORTS the invalidation/re-bootstrap requirement on iOS too.** Because the item "is invalidated" on enrolment change, iOS has the same recovery obligation as Android: a coach who adds a fingerprint loses the key and must be re-bootstrapped, not crash-looped.
- **PARTIAL GAP — the brief asked specifically for `kSecAccessControlBiometryCurrentSet`.** The modern Swift-facing symbol is `SecAccessControlCreateFlags.biometryCurrentSet`; the C constant historically spelled `kSecAccessControlBiometryCurrentSet` / `kSecAccessControlTouchIDCurrentSet` did not resolve as its own page in this retrieval. I am quoting the symbol that Apple currently documents rather than asserting the older spelling's page text.
