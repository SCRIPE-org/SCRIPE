# Flutter official docs — Obfuscate Dart code (`--obfuscate` / `--split-debug-info`)

- URL: https://docs.flutter.dev/deployment/obfuscate
- Raw source: https://raw.githubusercontent.com/flutter/website/main/sites/docs/src/content/deployment/obfuscate.md
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter documentation; retrieved from the docs repo source so the text is exact.
- Recency: `main` branch of flutter/website as of 2026-08-16.
- Bias: Flutter team has a mild incentive to make the framework look production-ready, yet this page is unusually candid about limitations — which raises its credibility.

## Verbatim quotes — what obfuscation IS

> "[Code obfuscation][] is the process of modifying an app's binary to make it harder for humans to understand. Obfuscation hides function and class names in your compiled Dart code, replacing each symbol with another symbol, making it difficult for an attacker to reverse engineer your proprietary app."

## Verbatim quotes — what it explicitly does NOT protect against

Section literally headed `## Limitations and warnings`:

> "**Flutter's code obfuscation works only on a [release build][].**"

> ":::warning
> It is a **poor security practice** to store secrets in an app.
> :::"

The single most important sentence on the page:

> "Obfuscating your code does _not_ encrypt resources nor does it protect against reverse engineering. It only renames symbols with more obscure names."

> "Web apps don't support obfuscation. A web app can be [minified][], which provides a similar result. When you build a release version of a Flutter web app, the web compiler minifies the app."

## Verbatim — supported targets

> "The following build targets support the obfuscation process described on this page:
> * `aar`
> * `apk`
> * `appbundle`
> * `ios`
> * `ios-framework`
> * `ipa`
> * `linux`
> * `macos`
> * `macos-framework`
> * `windows`"

## Verbatim — the command

> "To obfuscate your app and create a symbol map, use the `flutter build` command in release mode with the `--obfuscate` and `--split-debug-info` options. If you want to debug your obfuscated app in the future, you will need the symbol map."

> ```console
> $ flutter build <build-target> \
>    --obfuscate \
>    --split-debug-info=/<symbols-directory>
> ```

> "Once you've obfuscated your binary, **backup the SYMBOLS file**. You might need this if you lose your original SYMBOLS file and you want to de-obfuscate a stack trace."

De-obfuscating a crash:

> ```console
> $ flutter symbolize \
>    -i <stack-trace-file> \
>    -d <obfuscated-symbols-file>
> ```

Obfuscation map (opt-in, separate flag):

> "An obfuscation map is a JSON array with pairs of original names and obfuscated names. For example, `[\"MaterialApp\", \"ex\", \"Scaffold\", \"ey\"]`, where `ex` is the obfuscated name of `MaterialApp`."

> ```console
> $ flutter build <build-target> \
>    --obfuscate \
>    --split-debug-info=/<symbols-directory> \
>    --extra-gen-snapshot-options=--save-obfuscation-map=/<obfuscation-map-file>
> ```

## Verbatim — caveats that will break your code

> "## Caveat
> Be aware of the following when coding an app that will eventually be an obfuscated binary.
> * Code that relies on matching specific class, function, or library names will fail. For example, the following call to `expect()` won't work in an obfuscated binary:
> ```dart
> expect(foo.runtimeType.toString(), equals('Foo'));
> ```
> * Enum names are not obfuscated currently."

## Verbatim — the CLI's own help text

From `packages/flutter_tools/lib/src/runner/flutter_command.dart` on flutter/flutter `master`:

`--split-debug-info`:
> "In a release build, this flag reduces application size by storing Dart program symbols in a separate file on the host rather than in the application. The value of the flag should be a directory where program symbol files can be stored for later use. These symbol files contain the information needed to symbolize Dart stack traces. For an app built with this flag, the \"flutter symbolize\" command with the right program symbol file is required to obtain a human readable stack trace.\nThis flag cannot be combined with \"--analyze-size\"."

`--obfuscate`:
> "In a release build, this flag removes identifiers and replaces them with randomized values for the purposes of source code obfuscation. This flag must always be combined with \"--split-debug-info\" option, the mapping between the values and the original identifiers is stored in the symbol map created in the specified directory."

## What this supports / refutes

- **REFUTES** the widespread claim that `--obfuscate` protects secrets or prevents reverse engineering.
  Flutter's own documentation says the opposite in as many words: it does not encrypt resources and does not
  protect against reverse engineering; it only renames symbols.
- SUPPORTS `--split-debug-info` as primarily a **binary-size** measure (per the CLI help text) that
  secondarily removes symbol names from the shipped artifact. Its security value is incidental.
- CONFIRMS a hard dependency: `--obfuscate` **must** be combined with `--split-debug-info`.
- CONFIRMS an operational requirement: you must archive the SYMBOLS directory per build/version, or you
  permanently lose the ability to read production crash traces. This is a CI artifact-retention task, not
  a code task.
- CONFIRMS two real breakage risks to check for in a Flutter codebase: `runtimeType.toString()` comparisons,
  and any reflection-ish string matching on class names (common in hand-rolled JSON/DI/routing code).
  Enum `.name` is currently safe.
- Maps to MASTG **MASVS-RESILIENCE-3** territory, tests MASTG-TEST-0368 / 0369 / 0391 — all `[R]` profile
  (source 43). So obfuscation is **not** a baseline requirement; it is cheap defence-in-depth.
