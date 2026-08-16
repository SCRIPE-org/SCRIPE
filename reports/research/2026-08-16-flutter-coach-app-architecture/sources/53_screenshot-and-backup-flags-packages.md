# Screenshot prevention (FLAG_SECURE) and backup flags in Flutter — package maintenance reality

- URLs:
  - https://pub.dev/packages/flutter_windowmanager
  - https://pub.dev/packages/screen_protector
  - https://pub.dev/packages/no_screenshot
  - https://pub.dev/packages/secure_application
  - GitHub repo status via https://api.github.com/repos/<owner>/<repo>
- Retrieved: 2026-08-16
- Type: package-registry + github
- Credibility (1-5): 5 for the dates/versions/repo state; 3 for the "abandoned" judgement, which is my inference from those facts.
- Recency: all figures as of 2026-08-16.
- Bias: none in the numbers.

## Verbatim registry + repo data

| package | latest | published | likes | pub pts | dl/30d | GitHub last push | archived | open issues |
|---|---|---|---|---|---|---|---|---|
| `flutter_windowmanager` | 0.2.0 | **2021-08-26** | 368 | 160/160 | 6,167 | **2023-08-20** | false | 26 |
| `screen_protector` | 1.5.3 | 2026-07-14 | 324 | 150/160 | 125,521 | — | — | — |
| `no_screenshot` | 2.0.1 | **2026-08-08** | 283 | 160/160 | 112,930 | **2026-08-13** | false | 0 |
| `secure_application` | 4.1.0 | 2025-03-17 | 551 | 140/160 | 20,946 | — | — | — |

`flutter_windowmanager` pubspec description, verbatim:
> "A Flutter plugin for manipulating Android WindowManager LayoutParams."

Note it is **not flagged discontinued on pub.dev** (`isDiscontinued` is empty, `replacedBy` is empty) and
its GitHub repo is **not archived**. But:

## ANSWER: is `flutter_windowmanager` abandoned?

**Effectively yes, though not formally.** The evidence:

- Last pub.dev release: **2021-08-26** — nearly five years before retrieval.
- Last GitHub push: 2023-08-20 — three years before retrieval.
- 26 open issues, no releases addressing them.
- Downloads have collapsed to 6,167/30d, versus 125,521 for `screen_protector` and 112,930 for
  `no_screenshot` — a ~20x gap that shows the ecosystem has already migrated away.

It is *not* marked discontinued, so pub.dev will not warn you. Judge it by the dates, not the badge.
For a 2026 build, use `no_screenshot` (released 2026-08-08, pushed 2026-08-13, 160/160 pub points,
zero open issues) or `screen_protector` (released 2026-07-14). Both are alive; `flutter_windowmanager`
is not.

## The Android backup flags — no package needed

`android:allowBackup="false"` and `android:fullBackupContent` are **manifest attributes**, not plugin
functionality. They are edited directly in `android/app/src/main/AndroidManifest.xml`. No dependency,
no Dart code, no maintenance risk.

The flutter_secure_storage README (source 44) independently requires this same change:

> "Add the following to your `android/app/src/main/AndroidManifest.xml`:
> ```xml
> <application
>   android:allowBackup="false"
>   ...>
> </application>
> ```"

This is the single highest-value/lowest-effort item on any Flutter hardening list: one attribute,
zero dependencies, and it satisfies MASTG-TEST-0216 and MASTG-TEST-0262 — both `[L1, L2, P]`, i.e.
genuinely **baseline** (source 43) — while simultaneously preventing the
`java.security.InvalidKeyException: Failed to unwrap key` class of secure-storage failure.

## What OWASP actually requires here — the surprising part

Per the MASTG profile census (source 43), **screenshot prevention is NOT baseline**. Every relevant test
carries `[L2]`:

- MASTG-TEST-0289 (android) `[L2]` "Runtime Verification of Sensitive Content Exposure in Screenshots During App Backgrounding"
- MASTG-TEST-0292 (android) `[L2]` "`setRecentsScreenshotEnabled` Not Used to Prevent Screenshots When Backgrounded"
- MASTG-TEST-0293 (android) `[L2]` "`setSecure` Not Used to Prevent Screenshots in SurfaceViews"
- MASTG-TEST-0294 (android) `[L2]` "`SecureOn` Not Used to Prevent Screenshots in Compose Dialogs"
- MASTG-TEST-0290 (ios) `[L2]` "Runtime Verification of Sensitive Content Exposure in Screenshots During App Backgrounding"

Whereas **backup exclusion IS baseline** (`[L1, L2, P]`).

So the correct prioritisation is the reverse of what most Flutter hardening blogs assert: do the manifest
backup flag first (baseline, free, zero dependency), and treat FLAG_SECURE as an L2 add-on requiring a
third-party plugin.

## Note on FLAG_SECURE's real-world cost

FLAG_SECURE is all-or-nothing per window on Android and blocks legitimate user screenshots. For an app
where users routinely screenshot to share (schedules, rosters, session plans, stats), applying it globally
is a UX regression with modest security benefit. The targeted use — suppressing the app-switcher snapshot
while backgrounded — is what MASTG-TEST-0292/0289 actually test, and `screen_protector` and
`no_screenshot` both expose that narrower capability.

## What this supports / refutes

- CONFIRMS `flutter_windowmanager` is stale (2021 release, 2023 last push) and should not be used in 2026,
  despite not being formally marked discontinued.
- SUPPORTS `no_screenshot` and `screen_protector` as the maintained alternatives.
- REFUTES the common checklist ordering that puts FLAG_SECURE above `allowBackup=false`. OWASP's own
  profile data puts backup exclusion at L1 and screenshot suppression at L2.
- CONFIRMS the backup flags need no package at all.
