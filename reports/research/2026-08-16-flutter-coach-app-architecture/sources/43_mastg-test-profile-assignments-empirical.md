# MASTG test→profile assignments — full census of 201 tests (empirical)

- URL: https://api.github.com/repos/OWASP/owasp-mastg/git/trees/master?recursive=1 plus 201 individual fetches of https://raw.githubusercontent.com/OWASP/owasp-mastg/master/tests-beta/<platform>/<group>/MASTG-TEST-NNNN.md
- Retrieved: 2026-08-16
- Type: official-standard (primary source, machine-harvested)
- Credibility (1-5): 5 — this is not an interpretation; it is the `profiles:` YAML frontmatter field the MASTG itself ships on every test.
- Recency: `master` branch as of 2026-08-16. Directory is named `tests-beta` — see caveat below.
- Bias: none; mechanical extraction.

## Method

Enumerated every `.md` under `tests-beta/` via the GitHub trees API (**201 files, `truncated: false`**), fetched each,
and extracted the `platform:`, `id:`, `title:` and `profiles:` frontmatter fields. Zero fetch failures.

Example of the frontmatter format, verbatim from `tests-beta/android/MASVS-STORAGE/MASTG-TEST-0200.md`:

```
---
platform: android
title: Files Written to External Storage
id: MASTG-TEST-0200
type: [dynamic, filesystem, manual]
weakness: MASWE-0002
profiles: [L1, L2]
---
```

## Verbatim data — profile distribution across all 201 tests

| profiles value | count |
|---|---|
| `[L1, L2]` | 91 |
| `[L2]` | 59 |
| `[R]` | 30 |
| `[P]` | 12 |
| `[L1, L2, P]` | 7 |
| `[L1]` | 1 |
| (no profiles field) | 1 |

**Tests carrying L1: 99 of 201.**

## Verbatim data — L1 coverage by MASVS group

| MASVS group | total tests | tests carrying L1 |
|---|---|---|
| MASVS-STORAGE | 24 | 18 |
| MASVS-CRYPTO | 20 | 16 |
| MASVS-AUTH | 11 | **0** |
| MASVS-NETWORK | 29 | 24 |
| MASVS-PLATFORM | 47 | 28 |
| MASVS-CODE | 23 | 13 |
| MASVS-RESILIENCE | 34 | **0** |
| MASVS-PRIVACY | 12 | **0** |

## Key findings, each traceable to a specific test ID

### 1. MASVS-RESILIENCE is R-profile, with a narrow L2 exception

30 of 34 RESILIENCE tests are `[R]`. **Zero** are L1. The only 4 non-R RESILIENCE tests are `[L2]` and all four are
about detecting whether the device has a screen lock configured:

- MASTG-TEST-0247 (android) `[L2]` "References to APIs for Detecting Secure Screen Lock"
- MASTG-TEST-0249 (android) `[L2]` "Runtime Use of Secure Screen Lock Detection APIs"
- MASTG-TEST-0246 (ios) `[L2]` "Runtime Use of Secure Screen Lock Detection APIs"
- MASTG-TEST-0248 (ios) `[L2]` "References to APIs for Detecting Secure Screen Lock"

Root/jailbreak, anti-hook, anti-debug, emulator detection and obfuscation are all `[R]`:

- MASTG-TEST-0324 (android) `[R]` "References to Root Detection Mechanisms"
- MASTG-TEST-0325 (android) `[R]` "Runtime Use of Root Detection Techniques"
- MASTG-TEST-0240 (ios) `[R]` "Jailbreak Detection in Code"
- MASTG-TEST-0241 (ios) `[R]` "Runtime Use of Jailbreak Detection Techniques"
- MASTG-TEST-0341 (android) `[R]` "Runtime Use of Hook Detection Techniques"
- MASTG-TEST-0354 (ios) `[R]` "Runtime Use of Hook Detection Techniques"
- MASTG-TEST-0351 (android) `[R]` "Runtime Use of Emulator Detection Techniques"
- MASTG-TEST-0367 (ios) `[R]` "Runtime Use of Virtual Device Detection Techniques"
- MASTG-TEST-0352 / 0353 (android) `[R]` debugging-detection references and runtime use
- MASTG-TEST-0401 / 0402 (ios) `[R]` debugging-detection references and runtime use
- MASTG-TEST-0368 (android) `[R]` "Insufficient Obfuscation of Security-Relevant Java/Kotlin Code"
- MASTG-TEST-0369 (android) `[R]` "Insufficient Obfuscation of Security-Relevant Native Code"
- MASTG-TEST-0391 (ios) `[R]` "Insufficient Obfuscation of Security-Relevant Native Code"
- MASTG-TEST-0226 (android) `[R]` "Debuggable Flag Enabled in the AndroidManifest"
- MASTG-TEST-0288 (android) `[R]` "Debugging Symbols in Native Binaries"
- MASTG-TEST-0219 (ios) `[R]` "Testing for Debugging Symbols"

### 2. Certificate pinning is L2, NOT L1

Every test that requires pinning to be *present* carries `[L2]`:

- MASTG-TEST-0242 (android) `[L2]` "Missing Certificate Pinning in Network Security Configuration"
- MASTG-TEST-0243 (android) `[L2]` "Expired Certificate Pins in the Network Security Configuration"
- MASTG-TEST-0244 (network) `[L2]` "Missing Certificate Pinning in Network Traffic"
- MASTG-TEST-0385 (ios) `[L2]` "Missing Certificate Pinning in ATS"

By contrast, tests that check you have not *broken* normal TLS validation are `[L1, L2]`:

- MASTG-TEST-0282 (android) `[L1, L2]` "Unsafe Custom Trust Evaluation"
- MASTG-TEST-0283 (android) `[L1, L2]` "Incorrect Implementation of Server Hostname Verification"
- MASTG-TEST-0396 (ios) `[L1, L2]` "References to URLSessionDelegate Bypassing Certificate Validation"
- MASTG-TEST-0397 (ios) `[L1, L2]` "References to WKNavigationDelegate Bypassing Certificate Validation"

### 3. Screenshot / FLAG_SECURE prevention is L2, not L1

- MASTG-TEST-0289 (android) `[L2]` "Runtime Verification of Sensitive Content Exposure in Screenshots During App Backgrounding"
- MASTG-TEST-0292 (android) `[L2]` "`setRecentsScreenshotEnabled` Not Used to Prevent Screenshots When Backgrounded"
- MASTG-TEST-0293 (android) `[L2]` "`setSecure` Not Used to Prevent Screenshots in SurfaceViews"
- MASTG-TEST-0294 (android) `[L2]` "`SecureOn` Not Used to Prevent Screenshots in Compose Dialogs"
- MASTG-TEST-0290 (ios) `[L2]` "Runtime Verification of Sensitive Content Exposure in Screenshots During App Backgrounding"
- MASTG-TEST-0258 (android) `[L2]` "References to Keyboard Caching Attributes in UI Elements"
- MASTG-TEST-0313 / 0314 (ios) `[L2]` keyboard-caching of text fields

### 4. Backup exclusion IS L1 (and P)

- MASTG-TEST-0216 (android) `[L1, L2, P]` "Sensitive Data Not Excluded From Backup"
- MASTG-TEST-0262 (android) `[L1, L2, P]` "References to Backup Configurations Not Excluding Sensitive Data"
- MASTG-TEST-0215 (ios) `[L1, L2, P]` "Sensitive Data Not Marked For Backup Exclusion"
- MASTG-TEST-0298 (ios) `[L1, L2, P]` "Runtime Monitoring of Files Eligible for Backup"

### 5. Logging hygiene is L1

- MASTG-TEST-0203 (android) `[L1, L2, P]` "Runtime Use of Logging APIs"
- MASTG-TEST-0231 (android) `[L1, L2, P]` "References to Logging APIs"
- MASTG-TEST-0296 (ios) `[L1, L2]` "Sensitive Data Exposure in Logs"
- MASTG-TEST-0297 (ios) `[L1, L2]` "Sensitive Data Exposure Through Logging APIs"

### 6. Unencrypted local storage is L1

- MASTG-TEST-0287 (android) `[L1, L2]` "Runtime Storage of Unencrypted Data via the SharedPreferences API"
- MASTG-TEST-0304 (android) `[L1, L2]` "References to Sensitive Data Unencrypted via Android Room Database"
- MASTG-TEST-0305 (android) `[L1, L2]` "Sensitive Data Stored Unencrypted via DataStore"
- MASTG-TEST-0306 (android) `[L1, L2]` "References to Sensitive Data Stored Unencrypted via Android Room DB"
- MASTG-TEST-0200/0201/0202 (android) `[L1, L2]` external-storage writes and APIs
- MASTG-TEST-0299 (ios) `[L1]` "Data Protection Classes for Files in Private Storage" — the only L1-exclusive test in the whole corpus
- MASTG-TEST-0303 (ios) `[L1, L2]` "References to APIs for Storing Unencrypted Data in Shared Storage"
- MASTG-TEST-0388 (ios) `[L1, L2]` "References to Sensitive Data Stored Unprotected in Shared App Group Containers"

### 7. Cleartext traffic is L1, and OWASP has a cross-platform-framework-specific test

- MASTG-TEST-0235 (android) `[L1, L2]` "Android App Configurations Allowing Cleartext Traffic"
- **MASTG-TEST-0237 (android) `[L1, L2]` "Cross-Platform Framework Configurations Allowing Cleartext Traffic"** — directly targets Flutter/RN-class apps
- MASTG-TEST-0236 (network) `[L1, L2]` "Cleartext Traffic Observed on the Network"
- MASTG-TEST-0233 (android) / 0321 (ios) `[L1, L2]` "Hardcoded HTTP URLs"
- MASTG-TEST-0322 (ios) `[L1, L2]` "App Transport Security Configurations Allowing Cleartext Traffic"

### 8. Dependency scanning / SBOM is L1

- MASTG-TEST-0272 (android) `[L1, L2]` "Identify Dependencies with Known Vulnerabilities in the Android Project"
- MASTG-TEST-0274 (android) `[L1, L2]` "Dependencies with Known Vulnerabilities in the App's SBOM"
- MASTG-TEST-0273 (ios) `[L1, L2]` "Identify Dependencies with Known Vulnerabilities by Scanning Dependency Managers Artifacts"
- MASTG-TEST-0275 (ios) `[L1, L2]` "Dependencies with Known Vulnerabilities in the App's SBOM"

### 9. Crypto hygiene is L1

- MASTG-TEST-0212 (android) / 0213 (ios) `[L1, L2]` "Use of Hardcoded Cryptographic Keys in Code"
- MASTG-TEST-0214 (ios) `[L1, L2]` "Hardcoded Cryptographic Keys in Files"
- MASTG-TEST-0204 (android) / 0311 (ios) `[L1, L2]` "Insecure Random API Usage"
- MASTG-TEST-0221 (android) / 0210 (ios) `[L1, L2]` "Broken Symmetric Encryption Algorithms"
- MASTG-TEST-0208 (android) / 0209 (ios) `[L1, L2]` "Insufficient Key Sizes"

### 10. MASVS-AUTH has zero L1 tests

All 11 AUTH tests are `[L2]`. All 12 PRIVACY tests are `[P]`.

## Caveats — stated plainly

- The directory is literally named **`tests-beta`**. There is a separate legacy `tests/` directory. The profile
  metadata exists only on the beta-format tests. I did NOT census the legacy `tests/` directory, so "99 of 201"
  describes the v2-format test corpus only, not necessarily every test the MAS project publishes.
- Profiles are attached to **tests**, never to MASVS controls. A statement like "MASVS-STORAGE-1 is L1" is not
  expressible in the MAS data model. The defensible statement is "the L1 profile includes 18 MASTG tests filed
  under MASVS-STORAGE".

## What this supports / refutes

- SUPPORTS (hard evidence): root/jailbreak detection, anti-tamper, anti-debug, emulator detection and obfuscation are
  R-profile only and therefore **not required at baseline**.
- SUPPORTS (hard evidence): certificate pinning is **L2**, not baseline.
- SUPPORTS (hard evidence): FLAG_SECURE / screenshot suppression is **L2**, not baseline — contradicting a lot of
  Flutter blog advice that treats it as table stakes.
- SUPPORTS: backup exclusion, log hygiene, no-cleartext, no-hardcoded-keys, dependency scanning and encrypted
  local storage ARE baseline.
- REFUTES: the idea that a "MASVS L1 checklist" can be written as a list of MASVS control IDs with levels. It cannot;
  the levels live one layer down, on tests.
