# "The ThemeData.useMaterial3 flag is true by default" — official breaking-change page
- URL: https://docs.flutter.dev/release/breaking-changes/material-3-default
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party breaking-change register
- Recency: Page last updated **2026-05-05**
- Bias: none.

## Verbatim quotes

Summary: **The ThemeData.useMaterial3 flag is now set to true by default.**

Version: landed in **3.13.0-4.0.pre**, stable in **Flutter 3.16**.

On the future of the flag:
> "Support for Material 2 and configuring the `useMaterial3` property will eventually be deprecated and removed."

Opt-out (still possible):
```dart
MaterialApp(
  theme: ThemeData(
    useMaterial3: false,
    // ... other theme properties
  ),
)
```

Migration guidance retrieved: update `ThemeData.colorScheme` and `ThemeData.textTheme`; add component-specific themes such as `ThemeData.segmentedButtonTheme` or `ThemeData.snackBarTheme` as needed; manually migrate to new Material 3 widgets (e.g. `NavigationBar`); Material 2 motion curves have been renamed to include "legacy" and will eventually be deprecated.

## What this supports / refutes

- ANSWERS the research question precisely: **M3 IS the default** (since Flutter 3.16), but as of this page's 2026-05-05 revision the flag is **NOT yet removed and NOT yet deprecated** — only slated to be. Anyone claiming "the flag was removed" is wrong as of retrieval.
- SUPPORTS: a greenfield 2026 project should simply not set `useMaterial3` at all — it is already true, and writing `useMaterial3: true` is redundant.
- SUPPORTS: M2 is a dead end. Do not build new theming on `ThemeData` M2 assumptions; the "legacy" motion-curve renaming is an explicit signal.
