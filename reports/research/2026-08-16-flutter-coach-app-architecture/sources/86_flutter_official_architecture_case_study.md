# Architecture case study (official Flutter docs) — the canonical directory layout
- URL: https://docs.flutter.dev/app-architecture/case-study
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party Flutter team documentation; this is the page that carries the actual recommended file tree (the "Compass app")
- Recency: Page last updated 2026-05-05
- Bias: Same as the guide — Flutter team promoting its own reference architecture. The Compass app is a demo, not a shipped commercial product.

## Verbatim quotes

The recommended directory structure, reproduced as shown:

```
lib/
  ui/
    core/
      ui/
        <shared_widgets>
      themes/
    <feature_name>/
      view_models/
        <view_model_class>.dart
      widgets/
        <feature_name>_screen.dart
        <other_widgets>
  domain/
    models/
      <model_name>.dart
  data/
    repositories/
      <repository_class>.dart
    services/
      <service_class>.dart
    model/
      <api_model_class>.dart
  config/
  utils/
  routing/
  main_staging.dart
  main_development.dart
  main.dart

test/
  data/
  domain/
  ui/
  utils/

testing/
  fakes/
  models/
```

On feature-first vs layer-first — the page states there are **"two popular means of organizing code"** (by feature; by type) and then:

> "The architecture recommended in this guide lends itself to a combination of the two. Data layer objects (repositories and services) aren't tied to a single feature, while UI layer objects (views and view models) are."

On the `testing/` folder:

> "a version of your app that you don't ship. It's the content that is tested."

## What this supports / refutes

- SUPPORTS (directly answers the research question): The official Flutter folder structure is a **HYBRID** — `ui/` is organized **by feature**, `data/` is organized **by type**. It is neither pure feature-first nor pure layer-first.
- SUPPORTS: `domain/` exists in the official tree but as `domain/models/` only — i.e. domain *models*, not `domain/usecases/`. The optional use-case layer is not in the baseline tree.
- SUPPORTS: Flavors are baked into the official tree via three entry points — `main_development.dart`, `main_staging.dart`, `main.dart`. This is the official flavor pattern (separate main files), not a runtime enum.
- SUPPORTS: `ui/core/themes/` is the official home for theming; `routing/` is a top-level sibling.
- SUPPORTS: A third top-level directory `testing/` (separate from `test/`) holds fakes and test models that ship as a testable-but-unshipped surface.
- NOTE: The page does not discuss use-cases in the package-structure section.
