# Root/jailbreak detection in Flutter — package status, and what MASVS-RESILIENCE actually asks for

- URLs:
  - https://pub.dev/packages/flutter_jailbreak_detection
  - https://pub.dev/packages/freerasp
  - MASVS controls: https://raw.githubusercontent.com/OWASP/owasp-masvs/master/controls/MASVS-RESILIENCE-{1,2,3,4}.md
  - Profile data: source 43
- Retrieved: 2026-08-16
- Type: package-registry + official-standard
- Credibility (1-5): 5 for registry/repo facts and OWASP control text.
- Recency: 2026-08-16.
- Bias: `freerasp` is published by Talsec, a commercial RASP vendor — the free tier is a funnel for a paid product. Weigh its marketing accordingly; the pub.dev metrics below are neutral facts.

## Verbatim registry + repo data

| package | latest | published | likes | pub pts | dl/30d | GitHub last push | archived | open issues | stars |
|---|---|---|---|---|---|---|---|---|---|
| `flutter_jailbreak_detection` | 1.10.0 | **2023-01-11** | 389 | 135/160 | 26,266 | 2025-04-23 | false | **43** | 84 |
| `freerasp` | 8.2.1 | **2026-08-10** | 608 | 160/160 | 45,927 | 2026-08-10 | false | 6 | 256 |

`flutter_jailbreak_detection` pubspec description, verbatim:
> "Flutter jailbreak and root detection plugin. This plugin wraps Rootbeer for use on Android and DTTJailbreakDetection for use on iOS."

## Maintenance verdict

- **`flutter_jailbreak_detection`: stale.** Last pub release 2023-01-11 — three and a half years. 43 open
  issues. 135/160 pub points. It wraps RootBeer and DTTJailbreakDetection, both of which are well-known to
  bypassers; a detection library that has not shipped in 3.5 years is, in a cat-and-mouse category, losing.
- **`freerasp`: actively maintained.** Released and pushed 2026-08-10, 160/160 pub points, only 6 open
  issues, 608 likes. It is the credible option if you decide you need this — with the caveat that it is
  vendor-operated and the free tier reports telemetry to Talsec.

## What MASVS-RESILIENCE actually asks for — verbatim controls

> **MASVS-RESILIENCE-1**: "The app validates the integrity of the platform."

> **MASVS-RESILIENCE-2**: "The app implements anti-tampering mechanisms."

> **MASVS-RESILIENCE-3**: "The app implements anti-static analysis mechanisms."

> **MASVS-RESILIENCE-4**: "The app implements anti-dynamic analysis techniques."

MASVS-RESILIENCE-1 description, verbatim:

> "Running on a platform that has been tampered with can be very dangerous for apps, as this may disable certain security features, putting the data of the app at risk. Trusting the platform is essential for many of the MASVS controls relying on the platform being secure (e.g. secure storage, biometrics, sandboxing, etc.). This control tries to validate that the OS has not been compromised and its security features can thus be trusted."

## The decisive point: RESILIENCE is R-profile, not baseline

From the MASTG test census (source 43): **MASVS-RESILIENCE has 34 tests. Zero carry the L1 profile.**
30 are `[R]`; the only 4 non-R tests are `[L2]` and are all about detecting whether a screen lock is set —
not about root detection.

The root/jailbreak tests specifically:
- MASTG-TEST-0324 (android) `profiles: [R]` — "References to Root Detection Mechanisms"
- MASTG-TEST-0325 (android) `profiles: [R]` — "Runtime Use of Root Detection Techniques"
- MASTG-TEST-0240 (ios) `profiles: [R]` — "Jailbreak Detection in Code"
- MASTG-TEST-0241 (ios) `profiles: [R]` — "Runtime Use of Jailbreak Detection Techniques"

And OWASP's own framing of the R profile (source 42), verbatim:

> "Note that the absence of any MAS-R measures does not inherently introduce vulnerabilities. Rather, these measures offer additional, threat-specific protection to applications."

> "Crucially, **MAS-R is meant to augment and not replace MAS-L1 and MAS-L2.** It should not be used standalone but as an extra layer of defense, supplementing the base security controls in a defense-in-depth strategy."

> "Note that these measures cannot assure a 100% effectiveness, as the reverse engineer will always have full access to the device and will therefore end up succeeding given enough time and resources."

And the MASVS foreword is blunter still:

> "some testers report a lack of obfuscation or root detection in an Android app as “security flaw”"

— framed there as an example of what security reports get *wrong*.

## ANSWER to the brief

> "Confirm which controls are RESILIENCE-only and therefore NOT required at baseline."

All four RESILIENCE controls — **MASVS-RESILIENCE-1, -2, -3, -4** — are outside the baseline. Concretely,
none of the following is required for an L1-equivalent app:

- root / jailbreak detection (RESILIENCE-1)
- anti-tampering / repackaging detection / signature verification at runtime (RESILIENCE-2)
- obfuscation, string encryption (RESILIENCE-3)
- anti-debugging, anti-hooking (Frida/Xposed), emulator detection (RESILIENCE-4)

Also outside the baseline: **MASVS-AUTH** entirely (all 11 AUTH tests are `[L2]`) and **MASVS-PRIVACY**
entirely (all 12 tests are `[P]` — a separate profile, applicable if you handle user-sensitive data, which
a sports/coaching app with athlete records almost certainly does).

## Practical recommendation

For a baseline Flutter build: **skip root/jailbreak detection.** It costs a dependency, generates support
tickets from legitimate power users on rooted-but-benign devices, is trivially bypassed by exactly the
attacker it targets, and OWASP explicitly says its absence is not a vulnerability.

Revisit only if there is a business asset to protect (payments, DRM, anti-cheat, licence enforcement) —
which is the literal definition of the MAS-R profile. If you do, use `freerasp`, not
`flutter_jailbreak_detection`.

## What this supports / refutes

- REFUTES the near-universal Flutter blog advice to add root/jailbreak detection to every app.
- CONFIRMS `flutter_jailbreak_detection` is stale (2023 release, 43 open issues) and should not be the
  choice in 2026.
- CONFIRMS `freerasp` is the maintained alternative, with a vendor-incentive caveat.
- SUPPORTS descoping all of MASVS-RESILIENCE from a baseline security work package, with an OWASP citation
  to defend the decision in review.
