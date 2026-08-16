# OWASP MASTG — event-bound vs crypto-bound biometrics: the `CryptoObject` requirement (MASTG-TEST-0327, MASTG-TEST-0018)

- URL (current V2 test): https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests-beta/android/MASVS-AUTH/MASTG-TEST-0327.md (HTTP 200)
- URL (deprecated V1 test, retained for the named bypass tooling): https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests/android/MASVS-AUTH/MASTG-TEST-0018.md (HTTP 200)
- Retrieved: 2026-08-16
- Type: official-standard
- Credibility (1-5): 5 — current OWASP MASTG master. MASTG-TEST-0327 is a live V2 test; MASTG-TEST-0018 is explicitly marked `status: deprecated`, `covered_by: [MASTG-TEST-0326 … 0330]`.
- Recency: master branch as of 2026-08-16.
- Bias: Non-profit standards body, no commercial incentive.

## Verbatim quotes

### MASTG-TEST-0327 — "References to APIs for Event-Bound Biometric Authentication"

Front matter, verbatim:

> "platform: android
> title: References to APIs for Event-Bound Biometric Authentication
> id: MASTG-TEST-0327
> apis: [BiometricPrompt, BiometricPrompt.CryptoObject, authenticate]
> type: [static, code]
> weakness: MASWE-0020
> profiles: [L2]
> best-practices: [MASTG-BEST-0036]"

Overview, verbatim:

> "This test checks if the app implements event-bound biometric authentication (@MASTG-KNOW-0001) to access sensitive resources (e.g., tokens, keys), where authentication success relies solely on a callback result rather than being cryptographically bound to sensitive operations and requiring user presence."

The two decisive paragraphs, verbatim:

> "When used **without a `CryptoObject`** the app relies on the [`onAuthenticationSucceeded`](…) callback to determine if authentication was successful (event-bound). This makes it susceptible to logic manipulation by overwriting the callback without successfully passing the biometric verification."

> "In contrast, when a `CryptoObject` is used (crypto-bound), the app passes a cryptographic object (e.g., `Cipher`, `Signature`, `Mac`) that requires user authentication. This ensures authentication is not just a one-time boolean, but part of a secure data retrieval path (out-of-process), so bypassing authentication becomes significantly harder."

### MASTG-TEST-0018 — "Testing Biometric Authentication" (deprecated, but names the working bypass)

Verbatim:

> "- [Fingerprint bypass](https://github.com/FSecureLABS/android-keystore-audit/blob/master/frida-scripts/fingerprint-bypass.js \"Fingerprint Bypass\"): This Frida script will bypass authentication when the `CryptoObject` is not used in the `authenticate` method of the `BiometricPrompt` class. The authentication implementation relies on the callback `onAuthenticationSucceded` being called."

> "- [Fingerprint bypass via exception handling](…): This Frida script will attempt to bypass authentication when the `CryptoObject` is used, but used in an incorrect way."

Verbatim caution on third-party SDKs:

> "Note that there are quite some vendor/third party SDKs, which provide biometric support, but which have their own insecurities. Be very cautious when using third party SDKs to handle sensitive authentication logic."

### Related current V2 tests in the same family (front matter, verbatim titles)

> "MASTG-TEST-0326 — References to APIs Allowing Fallback to Non-Biometric Authentication" (`weakness: MASWE-0021`, `best-practices: [MASTG-BEST-0031]`)
> "MASTG-TEST-0328 — References to APIs Detecting Biometric Enrollment Changes" (`weakness: MASWE-0022`, `best-practices: [MASTG-BEST-0037]`)
> "MASTG-TEST-0329 — References to APIs Enforcing Authentication without Explicit User Action" (`weakness: MASWE-0020`, `best-practices: [MASTG-BEST-0038]`)
> "MASTG-TEST-0330 — References to APIs for Keys used in Biometric Authentication with Extended Validity Duration" (`weakness: MASWE-0020`, `best-practices: [MASTG-BEST-0036]`)

MASTG-BEST titles retrieved verbatim from https://raw.githubusercontent.com/OWASP/owasp-mastg/master/best-practices/:

> "MASTG-BEST-0031 — Enforce Strong Biometrics for Sensitive Operations — platform: android"
> "MASTG-BEST-0036 — Use Cryptographic Binding for Biometric Authentication — platform: android"
> "MASTG-BEST-0037 — Invalidate Biometric Keys on Enrollment Changes — platform: android"
> "MASTG-BEST-0038 — Require Explicit User Confirmation for Biometric Authentication — platform: android"

## What this supports / refutes

- **DIRECTLY AND EXACTLY SUPPORTS the caveat the brief asked for.** OWASP's own words: a callback/boolean result is "event-bound" and "susceptible to logic manipulation by overwriting the callback without successfully passing the biometric verification". A published Frida script exists specifically for this case. This is not theoretical.
- **`local_auth` is structurally event-bound.** Its Dart API returns `Future<bool>`; there is no `CryptoObject` parameter and no way to obtain a `Cipher` from it (source 141). Therefore an app that gates youth-safeguarding data on `if (await auth.authenticate())` sits exactly on MASTG-TEST-0327's failing condition.
- **SUPPORTS the prescribed secure pattern** and gives it an exact citable ID: **MASTG-BEST-0036 "Use Cryptographic Binding for Biometric Authentication"**, tested by **MASTG-TEST-0327**, weakness **MASWE-0020**.
- **IMPORTANT LIMIT — all of these are `platform: android`.** Every one of MASTG-BEST-0031/0036/0037/0038 is Android-only. There is no iOS counterpart best-practice ID in the MASTG best-practices directory. iOS key binding must be cited from Apple's own docs (sources 147, 148) instead of from OWASP.
- **Profile note:** MASTG-TEST-0327 carries `profiles: [L2]`, not L1. Under the MASTG profile scheme this is a raised-assurance test, not a baseline one — relevant when arguing scope, though a youth-safeguarding app is exactly the L2 case.
