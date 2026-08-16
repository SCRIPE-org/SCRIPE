# melos on pub.dev — monorepo tooling, version + maintainership check
- URL: https://pub.dev/packages/melos
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 — pub.dev is the authoritative registry; version, publish date, publisher and download counts are machine-generated facts
- Recency: Latest version 8.3.0, published **44 hours before retrieval** (i.e. ~2026-08-15)
- Bias: Publisher-authored README text is promotional; the version/date/publisher metadata is not.

## Verbatim quotes

Package description:
> "A tool for managing Dart & Flutter repositories with multiple packages (monorepo). Supports automated versioning via Conventional Commits. Inspired by JavaScripts Lerna package."

On the workspace list limitation:
> "The `workspace` list doesn't support globs yet."

## Retrieved facts

| Field | Value |
|---|---|
| Latest version | **8.3.0** |
| Published | **44 hours ago** (retrieved 2026-08-16) |
| Publisher | **Invertase** (verified publisher, invertase.io) |
| Likes | 939 |
| Pub points | 160 |
| Downloads | 1.37M |

Additional retrieved content: Melos 7.x.x onward relies on **pub workspaces** rather than generating `pubspec_overrides.yaml` files. Migration requires adding `resolution: workspace` to each package pubspec and listing all packages under a `workspace:` key in the root pubspec.yaml. Dart SDK **3.6.0 or newer** is required to use pub workspaces with Melos.

## What this supports / refutes

- REFUTES the hypothesis that melos is abandoned in 2026: version 8.3.0 published ~2 days before retrieval, 1.37M downloads. It is **actively maintained**.
- REFUTES (partially) the hypothesis that maintainership moved away from Invertase: pub.dev still lists **Invertase** as the verified publisher as of 2026-08-16. I could NOT verify any transfer to "the Flutter community"; the registry contradicts it.
- SUPPORTS a crucial nuance: melos did **not** get superseded by Dart pub workspaces — it **adopted** them. Since v7, melos delegates dependency resolution to pub workspaces and layers scripting/versioning/changelog automation on top. The two are complementary, not competing.
- SUPPORTS: melos still adds value over bare workspaces specifically for (a) Conventional-Commits-driven versioning, (b) cross-package script running.
