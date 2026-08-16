# Dart pub workspaces (official Dart docs) — the native monorepo mechanism
- URL: https://dart.dev/tools/pub/workspaces
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Dart team documentation for the package manager itself
- Recency: Page last updated **May 15, 2026**
- Bias: Dart team documenting its own feature; no comparative claims made against third-party tools.

## Verbatim quotes

Definition:
> "Pub allows you to organize your repository as a _workspace_ using a single shared resolution for all your packages."

SDK requirement:
> "Support for pub workspaces was introduced in Dart 3.6.0."

All workspace packages must have an SDK constraint of `^3.6.0` or higher.

Root `pubspec.yaml` syntax:
```yaml
workspace:
  - packages/shared
  - packages/client_package
  - packages/server_package
```

Individual package `pubspec.yaml` syntax:
```yaml
resolution: workspace
```

On the shared lockfile:
> "a single `pubspec.lock` next to the root `pubspec.yaml` that contains the resolution of all the `dependencies` and `dev_dependencies` of all the workspace packages."

## What this supports / refutes

- CONFIRMS the research premise: Dart pub workspaces are real, are native to the SDK, and landed in **Dart 3.6.0**. The `workspace:` / `resolution: workspace` syntax is verified verbatim from the official docs.
- REFUTES the framing "workspaces supersede melos": **this page contains no mention of melos and makes no comparison.** Any "workspaces replaced melos" claim cannot be sourced here.
- SUPPORTS: what workspaces provide is *dependency resolution* (one `pubspec.lock`, one `.dart_tool/package_config.json`, one `pub get`). They do NOT provide script orchestration, cross-package versioning, or changelog generation — which is exactly the residual value melos retains (see source 88).
- IMPLICATION for a small team: if the only monorepo need is "several local packages resolving together", pub workspaces alone are sufficient and add zero third-party tooling. melos becomes justified only when cross-package script running and automated versioning are needed.
