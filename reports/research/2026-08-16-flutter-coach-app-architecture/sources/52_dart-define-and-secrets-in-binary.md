# `--dart-define` / `--dart-define-from-file` — what they are, and that they do NOT hide secrets

- URLs:
  - CLI definition (authoritative): https://raw.githubusercontent.com/flutter/flutter/master/packages/flutter_tools/lib/src/runner/flutter_command.dart
  - Only official docs mention: https://docs.flutter.dev/deployment/cd — raw at https://raw.githubusercontent.com/flutter/website/main/sites/docs/src/content/deployment/cd.md
  - Secrets-in-app warning: https://docs.flutter.dev/deployment/obfuscate
- Retrieved: 2026-08-16
- Type: official-docs / source code
- Credibility (1-5): 5 — the `argParser` help strings are the definitive description of the flags' contract.
- Recency: flutter/flutter `master` and flutter/website `main` as of 2026-08-16.
- Bias: none.

## IMPORTANT NEGATIVE FINDING

**There is no dedicated official Flutter documentation page for `--dart-define-from-file`.**

I enumerated every markdown file under `sites/docs/src/content/` in flutter/website `main`
(706 files; 152 plausibly relevant by filename) and fetched each candidate, testing for the string
`dart-define`. Exactly four files matched:

- `sites/docs/src/content/deployment/cd.md`
- `sites/docs/src/content/testing/integration-tests/index.md`
- `sites/docs/src/content/tools/devtools/custom-tool.md`
- `sites/docs/src/content/ui/accessibility/accessibility-testing.md`

The flavors page (`deployment/flavors.md`) does **not** mention it. So the authoritative description is the
CLI help text, not a docs page. Any blog claiming to quote "the official docs on --dart-define-from-file"
is quoting something that does not exist.

## Verbatim — the authoritative definition (flutter_tools argParser help)

`--dart-define` / `-D`:
> "Additional key-value pairs that will be available as constants from the String.fromEnvironment, bool.fromEnvironment, and int.fromEnvironment constructors.\nMultiple defines can be passed by repeating \"--dart-define\" multiple times."
> `valueHelp: 'foo=bar'`

`--dart-define-from-file`:
> "The path of a .json or .env file containing key-value pairs that will be available as environment variables.\nThese can be accessed using the String.fromEnvironment, bool.fromEnvironment, and int.fromEnvironment constructors.\nMultiple defines can be passed by repeating \"--dart-define-from-file\" multiple times.\nEntries from \"--dart-define\" with identical keys take precedence over entries from these files."
> `valueHelp: 'use-define-config.json|.env'`

**Read what is absent.** Neither help string makes any claim about secrecy, encryption, protection, or
security. The flags are described purely as a mechanism for injecting **compile-time constants**. The word
"secure" does not appear.

Precedence rule worth knowing: `--dart-define` beats `--dart-define-from-file` on key collision.

## Verbatim — the only official docs usage, and its actual purpose

From `deployment/cd.md` (Continuous Delivery):

> "The main thing to consider is that since cloud instances are ephemeral and untrusted, you won't be leaving your credentials like your Play Store service account JSON or your iTunes distribution certificate on the server."

> "Continuous Integration (CI) systems generally support encrypted environment variables to store private data. You can pass these environment variables using `--dart-define MY_VAR=MY_VALUE` while building the app."

> "**Take precaution not to re-echo those variable values back onto the console in your test scripts**. Those variables are also not available in pull requests until they're merged to ensure that malicious actors cannot create a pull request that prints these secrets out. Be careful with interactions with these secrets in pull requests that you accept and merge."

**Note carefully what this is about**: keeping secrets out of the *repository* and off the *CI console*.
It says nothing about the secret's fate once compiled into the app. The threat model here is
"a contributor opens a malicious PR", not "an attacker unzips your APK".

## Verbatim — Flutter's own statement on secrets in apps

From `deployment/obfuscate.md`:

> ":::warning
> It is a **poor security practice** to store secrets in an app.
> :::"

And:

> "Obfuscating your code does _not_ encrypt resources nor does it protect against reverse engineering. It only renames symbols with more obscure names."

## ANSWER to the brief

> "Critically: does --dart-define actually HIDE secrets in the binary? (It does NOT — strings are still extractable.) Find a source that says this plainly."

**Answer: No, it does not.**

The cleanest primary-source proof is a two-step argument entirely from Flutter's own material:

1. The flags' contract is to make values available via `String.fromEnvironment` — i.e. they become
   **compile-time constants baked into the AOT snapshot**. That is the entire documented behaviour; no
   protection is claimed.
2. Flutter's own security warning states that storing secrets in an app is poor practice, and that
   obfuscation does not encrypt resources. A constant string in the snapshot is a resource that is neither
   encrypted nor removed.

Mechanically: `--dart-define` values land in `libapp.so` (Android) / the App.framework snapshot (iOS) as
literal data in the object pool, recoverable with `strings` or any Flutter snapshot parser.

Secondary sources located that state this plainly (all community-authored, credibility 2-3, listed for
completeness — none is a primary source and none should be cited alone):
- https://www.guardsquare.com/blog/current-state-and-future-of-reversing-flutter-apps (vendor blog — Guardsquare sells obfuscation, so it has a direct commercial incentive to emphasise Flutter's reversibility)
- https://medium.com/flutter-minds/part-23-reverse-engineering-libapp-so-extracting-hidden-secrets-from-compiled-flutter-code-6b98c6701abf
- https://blog.devgenius.io/i-decompiled-my-own-flutter-apk-heres-every-secret-it-was-leaking-607f11a458df
- https://github.com/Neoxs/reverse_flutter — self-described as tooling and guidelines for reverse engineering Flutter apps
- https://nerdzlab.com/reverse-engineering-a-flutter-app-how-secure-is-your-data-really/

I did **not** independently reproduce a string-extraction from a Flutter binary, so the *mechanism* claim
above rests on the documented compile-time-constant behaviour plus these secondary reports, not on my own
experiment.

## Practical consequence

`--dart-define-from-file` is a **build-configuration** tool, not a **secrets** tool. Legitimate uses:
API base URLs, environment names, feature flags, non-secret client IDs, Sentry DSNs (public by design).

Illegitimate uses: anything whose disclosure is a breach — third-party API secrets, signing keys,
service-account credentials, database passwords. Those belong on a server the app calls, behind the
user's own authentication. This maps to MASTG-TEST-0212 / 0213 "Use of Hardcoded Cryptographic Keys in
Code" and MASTG-TEST-0214 "Hardcoded Cryptographic Keys in Files" — all `[L1, L2]`, i.e. **baseline**
(source 43). Shipping a real secret via `--dart-define` is a baseline MASTG failure.

## What this supports / refutes

- REFUTES the very common claim that `--dart-define` is "the secure way to handle API keys in Flutter".
- SUPPORTS `--dart-define-from-file` as the right tool for per-environment build config, with `.env`/JSON
  files gitignored.
- FLAGS that there is no official docs page for the flag — the CLI help is the spec.
