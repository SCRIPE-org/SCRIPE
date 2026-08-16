# developer.android.com — Android Keystore system: key material never leaves the device

- URL: https://developer.android.com/privacy-and-security/keystore
- Retrieved: 2026-08-16
- Type: official-docs (platform vendor)
- Credibility (1-5): 5 — Google's own security documentation for the Keystore subsystem.
- Recency: unknown (page carries no visible last-updated date in the retrieved content).
- Bias: Platform vendor documenting its own security feature. Incentive is to present the feature favourably; the extraction-resistance claims are nonetheless specific and falsifiable.

## Verbatim quotes

On key material isolation:

> "Key material never enters the application process. When an app performs cryptographic operations using an Android Keystore key, behind the scenes plaintext, ciphertext, and messages to be signed or verified are fed to a system process that carries out the cryptographic operations. If the app's process is compromised, the attacker might be able to use the app's keys but can't extract their key material (for example, to be used outside of the Android device)."

On hardware binding:

> "Key material can be bound to the secure hardware of the Android device, such as the Trusted Execution Environment (TEE) or Secure Element (SE). When this feature is enabled for a key, its key material is never exposed outside of secure hardware. If the Android OS is compromised or an attacker can read the device's internal storage, the attacker might be able to use any app's Android Keystore keys on the Android device, but it can't extract them from the device."

On StrongBox:

> "Devices running Android 9 (API level 28) or higher can include a StrongBox KeyMint, an implementation of the KeyMint HAL that is backed by StrongBox. While hardware security modules (HSMs) broadly refer to secure key storage solutions resistant to Linux kernel compromises, StrongBox specifically denotes implementations in embedded SEs or integrated Secure Enclaves (iSE), providing stronger isolation and tamper resistance compared to the TEE."

On authentication-gated keys:

> "When generating or importing a key into the `AndroidKeyStore`, you can specify that the key is only authorized to be used if the user has been authenticated. The user is authenticated using a subset of their secure lock screen credentials (pattern/PIN/password, biometric credentials)."

On enrollment invalidation:

> "If a key only supports biometric credentials, the key is invalidated by default whenever new biometric enrollments are added. You can configure the key to remain valid when new biometric enrollments are added. To do so, pass `false` into `setInvalidatedByBiometricEnrollment()`."

## What this supports / refutes

- **SUPPORTS the crypto-shredding architecture at the platform level.** Because "key material never enters the application process" and, when hardware-bound, "is never exposed outside of secure hardware", a Keystore-held DB key genuinely cannot be exfiltrated by copying app storage. Destroying that key is therefore a real cryptographic erase, not a hope (pair with source 151).
- **SUPPORTS the "keys are not transferable" half of Q3, with an important precision.** The doc's claim is about *extraction*: an attacker "can't extract them from the device". That is a strong statement about device-binding and it is the mechanism behind non-transferability across backup/restore. However —
- **HONEST LIMIT — I did NOT find an explicit statement in this page saying "Keystore keys are excluded from Android Auto Backup / are not restored to a new device."** The non-transferability is an entailment of "never exposed outside secure hardware" (you cannot back up bytes you cannot read), not a sentence I retrieved. Anyone needing that as a hard citation should treat it as **reasoned inference from the extraction claim**, or find the Auto Backup documentation separately. I mark this as unverified rather than assert it.
- **CORROBORATES source 144** on default-true enrollment invalidation, from the guide rather than the javadoc — two independent renderings of the same platform contract.
- **SUPPORTS a threat-model boundary worth stating plainly**: on a compromised OS, an attacker "might be able to **use** any app's Android Keystore keys" on that device. Key binding stops exfiltration; it does not stop on-device misuse by a root-level attacker. This is exactly why the boolean-vs-CryptoObject distinction (source 139) matters and why key binding is necessary but not sufficient.
