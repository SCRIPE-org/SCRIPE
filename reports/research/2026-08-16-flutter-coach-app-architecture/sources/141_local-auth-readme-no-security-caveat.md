# flutter/packages — `local_auth` README: NEGATIVE FINDING, no cryptographic-binding caveat is documented

- URL: https://raw.githubusercontent.com/flutter/packages/main/packages/local_auth/local_auth/README.md (HTTP 200, 5249 bytes)
- Retrieved: 2026-08-16
- Type: official-docs (first-party, flutter.dev-owned monorepo)
- Credibility (1-5): 5 — this is the canonical README rendered on pub.dev, fetched from the source repository.
- Recency: `main` branch as of 2026-08-16 (package version 3.0.2, published 2026-07-09).
- Bias: First-party package documentation. Incentive is toward ease of adoption; security caveats that complicate the "getting started" story are commonly omitted.

## Measured negative result (retrieval evidence)

Machine-checked greps over the complete retrieved README:

```
grep -i -E "secur|caveat|note|warn|not.*guarantee|bypass|Keystore|Keychain"
```

returned exactly **two** matches in the whole file, neither security-related:

- line 59: `if (availableBiometrics.isNotEmpty) {`  (a code sample)
- line 86: the Windows note quoted below

## Verbatim quotes

The only "Note" in the README, verbatim:

> "*Note*: `biometricOnly` is not supported on Windows since the Windows implementation's underlying API (Windows Hello) doesn't support selecting the authentication method."

## What this supports / refutes

- **ESTABLISHES A DOCUMENTATION GAP, not a package defect.** The official `local_auth` README contains **no** mention of: Keystore, Keychain, `CryptoObject`, `SecAccessControl`, key binding, callback hooking, rooted/jailbroken devices, or any statement that the returned `bool` is not a cryptographic guarantee. A developer following only this README would have no signal that the pattern is bypassable.
- **REFUTES any claim that "the docs warn you about this".** They do not. The caveat must be sourced from OWASP MASTG (sources 138, 139), not from the package.
- **SUPPORTS the design conclusion**: `local_auth` is a *UX gate*. It is correct for "make the user present a finger before revealing the screen", and incorrect as the sole thing standing between a compromised device and youth-safeguarding notes. The cryptographic layer has to come from elsewhere (source 143 shows a package that supplies it).
- Honest limitation of this finding: the absence of a warning is evidence about documentation, not proof the package is insecure. The bypass claim itself rests on source 139, not on this file.
