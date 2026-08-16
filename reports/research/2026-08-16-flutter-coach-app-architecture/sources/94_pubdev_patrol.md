# patrol on pub.dev — E2E testing beyond integration_test
- URL: https://pub.dev/packages/patrol
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for metadata; 4 for capability claims (vendor README)
- Recency: Latest version 4.9.0, published **4 days ago** (≈ 2026-08-12)
- Bias: LeanCode sells Patrol Finance/cloud testing services; incentive to position integration_test as limited.

## Verbatim quotes

> "A powerful, multiplatform E2E UI testing framework for Flutter apps that overcomes the limitations of integration_test by handling native interactions."

Retrieved supporting content: the framework builds on `flutter_test` and `integration_test`, providing native UI control from Dart test code, plus a custom finder system for more concise widget testing.

## Retrieved facts

| Field | Value |
|---|---|
| Latest version | **4.9.0** |
| Published | **4 days ago** |
| Publisher | **leancode.co** (verified) |
| Likes | 710 |
| Pub points | **150** (not 160) |
| Downloads | 445k |
| License | Apache-2.0 |
| Docs | https://patrol.leancode.co |
| Repo | https://github.com/leancodepl/patrol |

## What this supports / refutes

- SUPPORTS: Patrol is the most actively-published package in this testing set (4 days). Very much alive in 2026.
- SUPPORTS: the specific gap it fills is **native interactions** (permission dialogs, notifications, system UI) that `integration_test` cannot drive. That is the honest decision criterion: adopt Patrol only if the E2E flows cross into native OS surfaces (camera/photo permission, push notification taps, biometric prompts).
- REFUTES over-adoption: it is an *additive* layer on integration_test, and it carries native-side setup (Gradle/Xcode config). For an MVP with 1-3 devs and no native-dialog-dependent critical path, it is not baseline.
- NOTE: 150 pub points, not the 160 that mocktail/alchemist/bloc_test/melos all scored.
