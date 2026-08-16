# Certificate pinning in Flutter — options, and OWASP's actual position (it is L2, not baseline)

- URLs:
  - https://pub.dev/packages/http_certificate_pinning
  - https://pub.dev/packages/dio
  - MASVS control: https://raw.githubusercontent.com/OWASP/owasp-masvs/master/controls/MASVS-NETWORK-2.md
  - MASTG profile data: see source 43
- Retrieved: 2026-08-16
- Type: package-registry + official-standard
- Credibility (1-5): 5 for the OWASP profile assignments and registry data; 3 for the operational-risk analysis, which is reasoned rather than sourced.
- Recency: 2026-08-16.
- Bias: none in the data.

## OWASP's actual position — the decisive evidence

The control exists. Verbatim, `MASVS-NETWORK-2`:

> "The app performs identity pinning for all remote endpoints under the developer's control."

Description:

> "Instead of trusting all the default root CAs of the framework or device, this control will make sure that only very specific CAs are trusted. This practice is typically called certificate pinning or public key pinning."

**But every MASTG test that checks pinning is present carries the `[L2]` profile** — none carries `[L1]`
(harvested from test frontmatter, source 43):

- MASTG-TEST-0242 (android) `profiles: [L2]` — "Missing Certificate Pinning in Network Security Configuration"
- MASTG-TEST-0243 (android) `profiles: [L2]` — "Expired Certificate Pins in the Network Security Configuration"
- MASTG-TEST-0244 (network) `profiles: [L2]` — "Missing Certificate Pinning in Network Traffic"
- MASTG-TEST-0385 (ios) `profiles: [L2]` — "Missing Certificate Pinning in ATS"

By contrast, the tests that check you have not **broken** ordinary TLS validation are `[L1, L2]`:

- MASTG-TEST-0282 (android) `[L1, L2]` — "Unsafe Custom Trust Evaluation"
- MASTG-TEST-0283 (android) `[L1, L2]` — "Incorrect Implementation of Server Hostname Verification"
- MASTG-TEST-0234 (android) `[L1, L2]` — "Missing Implementation of Server Hostname Verification with SSLSockets"
- MASTG-TEST-0284 (android) `[L1, L2]` — "Incorrect SSL Error Handling in WebViews"
- MASTG-TEST-0396 (ios) `[L1, L2]` — "References to URLSessionDelegate Bypassing Certificate Validation"
- MASTG-TEST-0397 (ios) `[L1, L2]` — "References to WKNavigationDelegate Bypassing Certificate Validation"
- MASTG-TEST-0285 / 0286 (android) `[L1, L2]` — trusting user-provided CAs

## ANSWER to the brief

> "Note MASVS's actual position on pinning — is it required at baseline or a defense-in-depth extra?"

**Defence-in-depth extra. Not baseline.**

The precise formulation: at MAS-L1 you must not *undermine* TLS — no custom `badCertificateCallback` that
returns true, no disabled hostname verification, no trusting user-installed CAs, no cleartext. At MAS-L2 you
must additionally *pin*. The distinction is exactly the L1/L2 line in the test data above.

Also relevant, MAS-L1's stated threat model (source 42) explicitly excludes the attacker who owns the
device — and the primary thing pinning defends against is a user-installed interception CA on their own
device. That is why it sits at L2:

> "the **primary user of the device** is not viewed as an adversary." (MAS-L1 assumptions)

And the MASVS foreword (source 41's repo) raises pinning as a genuinely open question rather than settled
doctrine:

> "But what about certificate or public key pinning? Does not doing it result in a vulnerability? Should this be a requirement if an app handles sensitive data, or is it maybe even counter-productive?"

That sentence is OWASP itself, in the MASVS foreword, acknowledging pinning may be counter-productive.

## Flutter implementation options — registry facts

| package | latest | published | likes | pub pts | dl/30d |
|---|---|---|---|---|---|
| `dio` | 5.11.0 | 2026-07-25 | 8344 | 160/160 | 3,953,993 |
| `http_certificate_pinning` | 3.0.2 | 2026-07-21 | 159 | **125/160** | 51,920 |

`http_certificate_pinning` is maintained (2026-07-21 release) but small — 159 likes, and notably only
**125/160 pub points**, the lowest score of any package surveyed in this research. That is a signal worth
checking before adopting.

Three implementation routes exist:

1. **Native config, no Dart dependency** — Android `network_security_config.xml` `<pin-set>`, iOS ATS.
   This is what MASTG-TEST-0242/0243/0385 actually inspect. Zero Dart packages. Pins are declarative and
   auditable. Downside: Android `<pin-set>` supports an expiration date, and MASTG-TEST-0243 specifically
   tests for **expired** pins — a real, tested failure mode.
2. **`dio` + `badCertificateCallback`** — no extra dependency if you already use dio. **This is the same
   hook that MASTG-TEST-0282 "Unsafe Custom Trust Evaluation" flags at L1 if implemented wrongly.**
   Getting it wrong turns a defence-in-depth measure into a *baseline* failure. That asymmetry is the core
   argument against hand-rolling it.
3. **`http_certificate_pinning`** — a wrapper; adds a dependency and its own maintenance risk.

## Operational risk — my analysis, not a sourced claim

Pinning's failure mode is a **remote, total, un-fixable-by-update outage**: if the pinned certificate or
intermediate rotates and shipped clients do not know the new pin, every installed app loses connectivity
until users install a new build. App-store review latency means that is days, not minutes. With ACME/short-
lived certificates now standard, rotation is frequent.

Mitigations that make pinning survivable: pin to the **public key** (SPKI) rather than the leaf certificate,
pin the intermediate CA rather than the leaf, always ship a **backup pin** for the next key, and add a
server-controlled kill switch. Without all of those, pinning converts a hypothetical MITM risk into a
concrete availability risk.

## Recommendation for a Flutter app at baseline

Do the L1 half properly and skip the L2 half unless the threat model demands it:
- Never install a `badCertificateCallback` that returns `true` — not even behind a debug flag that could
  ship (MASTG-TEST-0282, L1).
- `android:usesCleartextTraffic="false"` and a network security config that does not trust user CAs
  (MASTG-TEST-0235, 0286, L1).
- No hardcoded `http://` URLs (MASTG-TEST-0233 / 0321, L1).
- iOS ATS left at defaults, no exceptions (MASTG-TEST-0322, 0342, L1).

Add pinning only if handling payment or health-grade data, and only with SPKI pins plus a backup pin.

## What this supports / refutes

- REFUTES "certificate pinning is a baseline requirement for mobile apps". OWASP's own test profiles put it
  at L2, and the MASVS foreword openly questions whether it is even net-positive.
- SUPPORTS treating "don't break TLS" as the baseline obligation, which is free.
- FLAGS that a botched `badCertificateCallback` is worse than no pinning at all — it fails an L1 test.
