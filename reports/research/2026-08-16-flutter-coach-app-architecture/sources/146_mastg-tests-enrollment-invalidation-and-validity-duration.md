# OWASP MASTG — MASTG-TEST-0328 (enrollment-change invalidation) and MASTG-TEST-0330 (key validity duration)

- URLs (both HTTP 200):
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests-beta/android/MASVS-AUTH/MASTG-TEST-0328.md
  - https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests-beta/android/MASVS-AUTH/MASTG-TEST-0330.md
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — current OWASP MASTG V2 tests on master.
- Recency: master branch as of 2026-08-16.
- Bias: Non-profit standards body, no commercial incentive.

## Verbatim quotes

### MASTG-TEST-0328 — "References to APIs Detecting Biometric Enrollment Changes"

Front matter, verbatim:

> "platform: android
> title: References to APIs Detecting Biometric Enrollment Changes
> id: MASTG-TEST-0328
> apis: [KeyGenParameterSpec.Builder, setInvalidatedByBiometricEnrollment]
> type: [static, code]
> weakness: MASWE-0022
> profiles: [L2]
> best-practices: [MASTG-BEST-0037]"

Overview and evaluation, verbatim:

> "This test checks whether the app fails to protect sensitive operations against unauthorized access following biometric enrollment changes (@MASTG-KNOW-0001). An attacker who obtains the device passcode could add a new fingerprint or facial representation via system settings and use it to authenticate in the app."

> "This behaviour occurs when [`setInvalidatedByBiometricEnrollment`](…) is set to `false` when keys are generated."

> "By default and when set to `true`, a key becomes permanently invalidated if a new biometric is enrolled. As a result, only users whose biometric data was enrolled when the item was created can unlock it. This prevents unauthorized access through biometrics enrolled later."

> "The test case fails if the app uses `setInvalidatedByBiometricEnrollment(false)` for keys used to protect sensitive data resources."

### MASTG-TEST-0330 — "References to APIs for Keys used in Biometric Authentication with Extended Validity Duration"

Front matter, verbatim:

> "platform: android
> title: References to APIs for Keys used in Biometric Authentication with Extended Validity Duration
> id: MASTG-TEST-0330
> apis: [KeyGenParameterSpec.Builder, setUserAuthenticationParameters, setUserAuthenticationValidityDurationSeconds]
> type: [static, code]
> weakness: MASWE-0020
> profiles: [L2]
> best-practices: [MASTG-BEST-0036]"

The decisive guidance, verbatim:

> "This test checks if the app configures cryptographic keys with an extended validity duration that allows keys to remain unlocked beyond the immediate operation. When using biometric authentication with [`CryptoObject`](…), the authentication validity duration determines how long a key remains usable after successful authentication."

> "- **Duration = 0**: The key requires authentication for every cryptographic operation. This is the most secure configuration as each use of the key requires biometric verification.
> - **Duration > 0**: The key remains unlocked for the specified duration (in seconds) after successful authentication. When the duration is set to a high value in the range of minutes or hours an attacker with physical access to the phone could trigger sensitive operations without biometric verification."

### MASTG-TEST-0329 — explicit-confirmation note (same family), verbatim

> "Using [`setConfirmationRequired(false)`](…) is not inherently a vulnerability. It may be appropriate for low-risk operations, but for sensitive operations like payments or data access, the app should use `setConfirmationRequired(true)` or rely on the default behavior to [ensure the user explicitly confirms the authentication](…)."

## What this supports / refutes

- **SUPPORTS keeping `setInvalidatedByBiometricEnrollment` at its default `true`** and gives the attack it defends against in one sentence: an attacker with the passcode enrols their own finger and unlocks the app. For an app holding minors' safeguarding notes, this is the realistic threat (a device left unlocked around people who know the PIN), not a lab exploit. Citable as MASTG-TEST-0328 / MASTG-BEST-0037 / MASWE-0022.
- **SUPPORTS a concrete, citable answer on the inactivity window** — and it argues *against* long windows: "an attacker with physical access to the phone could trigger sensitive operations without biometric verification" when duration is "in the range of minutes or hours". OWASP's stated most-secure configuration is **duration = 0** (re-auth per key use).
- **CONFIRMS the Android trade-off found in source 144 from the standards side**: TEST-0328 wants enrollment invalidation; TEST-0330 wants duration 0. Both point the same way — duration 0 is the configuration that satisfies both, because `setInvalidatedByBiometricEnrollment` only applies when no positive validity duration is set.
- **REFUTES using `biometric_storage`'s `androidAuthenticationValidityDuration` option** for safeguarding data: it both lengthens the window (TEST-0330) and, per that package's own source comment, drops the `CryptoObject` entirely (source 143), failing TEST-0327 as well. Two failures from one option.
- **Scope caveat**: both tests are `platform: android` and `profiles: [L2]`. No iOS equivalents exist in MASTG.
