# Guardsquare — current state and future of reversing Flutter apps

- URL: https://www.guardsquare.com/blog/current-state-and-future-of-reversing-flutter-apps
- Retrieved: 2026-08-16
- Type: vendor-blog
- Credibility (1-5): **3** — technically detailed and written by people who do this professionally, but Guardsquare sells DexGuard/iXGuard, i.e. commercial mobile app hardening. It has a direct commercial incentive to demonstrate that Flutter's built-in obfuscation is insufficient. Corroborate its conclusions against Flutter's own docs (source 49) before relying on them.
- Recency: **published 2022-06-10** — four years old at retrieval. Its specific claims about tooling maturity and Dart snapshot format churn may be outdated; newer tools (e.g. Blutter) postdate it. Treat the *direction* as sound and the *details* as possibly stale.
- Bias: commercial obfuscation vendor. Stated plainly because it matters.

## Verbatim quotes

On why Flutter is harder than a typical Android app to reverse:

> "Flutter apps compile Dart ahead-of-time into native machine code (ARM/x86), there are no direct Dart source files to unzip, which makes recovering high-level source much harder."

Three named obstacles:

> "The Dart AOT snapshot format is changing a lot with each update."
> "All Dart frameworks are statically linked in the application binary."
> "The Dart code relies on the Dart VM to be executed."

The load-bearing quote — what `--obfuscate` does not cover:

> "Obfuscating Dart symbols makes stack traces unreadable without mapping files, raising the bar of app protection, but it does not encrypt strings, assets, or prevent native disassembly of the AOT binary, nor does it protect platform (Java/Kotlin/Obj-C/Swift) code."

> "no obfuscation is applied to the code itself, classical binary diffing tools such as BinDiff or Diaphora can be used to recover the original name of functions."

On strings and assets:

> "extract assets, read unprotected strings, and disassemble native code"

On the object pool indirection:

> "All of that is hidden through an indirection via the Dart VM object pool. Thus, our reverse engineering tools are not able to locate uses of Dart Objects."

Tooling named in the article: **reFlutter** ("modifies the Flutter runtime library to dump information at
runtime"), **darter** and **Doldrums** (Dart snapshot parsers), BinDiff and Diaphora (binary diffing).

## What this supports / refutes

- **CORROBORATES source 49** (Flutter's own docs) from an adversarial direction. Flutter says obfuscation
  "does not encrypt resources nor does it protect against reverse engineering"; Guardsquare says the same
  thing in operational terms — strings and assets are not encrypted, the native binary is disassemblable,
  and the Java/Kotlin/Swift layer is untouched. Two independent sources, opposite incentives, same
  conclusion. This is the triangulation for the claim that `--dart-define` secrets are extractable.
- SUPPORTS a nuance worth keeping: Flutter is genuinely *harder* to reverse than a standard Android app,
  because of AOT compilation, static linking and the object-pool indirection. "Extractable" is not the same
  as "trivial". But "harder" is not a security control, and OWASP's MAS-R notes say the reverse engineer
  succeeds given enough time regardless (source 42).
- CAVEAT ON RECENCY: the claim that snapshot-format churn impedes tooling was made in 2022. Parser tooling
  has matured since. Do not rely on format instability as protection.
- I did NOT verify any of the tool names by running them.
