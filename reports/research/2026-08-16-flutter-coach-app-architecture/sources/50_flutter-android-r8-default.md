# Flutter official docs — R8 / code shrinking on Android release builds

- URL: https://docs.flutter.dev/deployment/android
- Raw source: https://raw.githubusercontent.com/flutter/website/main/sites/docs/src/content/deployment/android.md
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 for provenance — but see the internal contradiction below, which lowers confidence in the *content*.
- Recency: `main` branch of flutter/website as of 2026-08-16 (the same file references Android 17 PQC APK signing, so it is current).
- Bias: none material.

## Verbatim quotes — and a documented contradiction

Section `## Shrink your code with R8`, body text:

> "[R8][] is the new code shrinker from Google.
> It's enabled by default when you build a release APK or AAB.
> To disable R8, pass the `--no-shrink` flag to
> `flutter build apk` or `flutter build appbundle`."

Immediately following, inside a `:::note` admonition on the same page:

> "Obfuscation and minification can considerably extend
> the compile time of an Android application.
>
> The `--[no-]shrink` flag has no effect.
> Code shrinking is always enabled in release builds.
> To learn more, check out [Shrink, obfuscate, and optimize your app][]."

**These two passages contradict each other.** The body says `--no-shrink` disables R8; the note says the
flag has no effect and shrinking is always on. Both are on the live page as of retrieval.

Reading: the `:::note` is a correction appended to stale body text. The operative fact is the note's:
**code shrinking (R8) is always enabled in Flutter release builds and cannot be turned off via the Flutter CLI.**
I am flagging this as a documentation defect rather than resolving it silently — anyone relying on
`--no-shrink` should verify empirically against their Flutter version rather than trusting either sentence.

Link targets, verbatim from the file:
> `[R8]: {{site.android-dev}}/studio/build/shrink-code`
> `[Shrink, obfuscate, and optimize your app]: {{site.android-dev}}/studio/build/shrink-code`

(i.e. both resolve to https://developer.android.com/studio/build/shrink-code)

## Verbatim — the docs' pointer to Dart obfuscation

Appearing in both the "Build an app bundle" and "Build an APK" sections:

> "At this point, you might consider [obfuscating your Dart code](/deployment/obfuscate) to make it more difficult to reverse engineer. Obfuscating your code involves adding flags to your build command and maintaining additional files to de-obfuscate stack traces."

Note the hedge: "you *might* consider". Flutter does not present Dart obfuscation as required.

## Verbatim — multidex interaction

> "This might also be encountered when running debug versions of your app using `flutter run` that doesn't have shrinking enabled."

— confirming shrinking is a release-only behaviour.

## ANSWER to the brief's questions

> "Android R8/ProGuard with Flutter: what is the current default? Does Flutter release build enable R8 by default?"

**Yes.** R8 is on by default for release APK/AAB builds, per the page's own words, and per the note it is
always on and not disengageable through the Flutter CLI. **No ProGuard configuration work is required to
get R8 running** — it is not opt-in.

Important scope limit (my analysis, not a quote): R8 shrinks and obfuscates the **Java/Kotlin** layer — the
plugin code and the Android embedding. It does **nothing** to the Dart code, which lives in `libapp.so` as
an AOT snapshot. Dart-side protection is `--obfuscate`, which is a separate, opt-in flag (source 49). This
is the single most common misunderstanding in Flutter hardening writeups.

Practical consequence: if a Flutter plugin misbehaves only in release builds, R8 stripping a reflectively
referenced class is a prime suspect, and the fix is `proguard-rules.pro` keep rules — even though you never
"enabled" R8.

## What this supports / refutes

- SUPPORTS: R8 is free — zero configuration, already on. There is no "enable R8" task for a checklist.
- REFUTES the common checklist item "turn on minifyEnabled/R8 for Flutter release builds" — it is already on.
- FLAGS a live documentation contradiction on the official page regarding `--no-shrink`.
- CLARIFIES that R8 ≠ Dart obfuscation; they cover disjoint parts of the binary.
