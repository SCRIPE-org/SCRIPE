# ThemeExtension class — official API docs (custom brand tokens)
- URL: https://api.flutter.dev/flutter/material/ThemeExtension-class.html
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — generated first-party API reference
- Recency: unknown (API docs pages do not carry a visible last-updated stamp in the fetched content)
- Bias: none.

## Verbatim quotes

> "An interface that defines custom additions to a `ThemeData` object."

On how to implement one:
> "subclass ThemeExtension, define a number of fields (e.g. Colors), and implement the copyWith and lerp methods."

The `lerp` method exists so theme changes animate smoothly between two ThemeExtension instances.

Two methods a subclass must implement:
1. `copyWith()` — creates a modified copy with specified field replacements
2. `lerp()` — linear interpolation between two ThemeExtension instances for smooth theme transitions

## What this supports / refutes

- SUPPORTS: `ThemeExtension<T>` is the **officially sanctioned mechanism for custom brand tokens** that do not fit into `ColorScheme`/`TextTheme`. The docs literally say it is "typically utilized for implementing custom colors".
- SUPPORTS: the `lerp` requirement is the reason to use ThemeExtension rather than a plain static constants class — it is what makes brand tokens animate correctly across a light/dark theme switch. A `class AppColors { static const … }` cannot do this.
- HONEST LIMITATION / FETCH GAP: the fetch **did not return the code sample** showing `Theme.of(context).extension<T>()`. I did not retrieve that snippet, so I am not quoting it. The retrieval-access pattern is referenced by the page but the literal example text was not captured.
