# Official Flutter RTL API surface — Directionality, TextDirection, EdgeInsetsDirectional
- URL: https://api.flutter.dev/flutter/widgets/Directionality-class.html
- URL: https://api.flutter.dev/flutter/dart-ui/TextDirection.html
- URL: https://api.flutter.dev/flutter/painting/EdgeInsetsDirectional-class.html
- Retrieved: 2026-08-16
- Type: official-docs
- Credibility (1-5): 5 — first-party generated API reference
- Recency: unknown (API doc pages carry no visible last-updated stamp)
- Bias: none.

(Three separate URLs combined into one file because they document one API surface and were retrieved in the same pass. Each quote below is attributed to its page.)

## Verbatim quotes

### Directionality (widgets library)
> "A widget that determines the ambient directionality of text and text-direction-sensitive render objects."

> "Padding depends on the Directionality to resolve EdgeInsetsDirectional objects into absolute EdgeInsets objects."

The widget takes a required `textDirection` parameter of type `TextDirection`.

**Retrieved limitation, stated honestly:** the Directionality page as fetched makes **no mention** of how directionality relates to `Localizations` or the active locale. It documents only explicit construction with a `textDirection` argument.

### TextDirection (dart:ui)
> "A direction in which text flows."

> **rtl** — "The text flows from right to left (e.g. Arabic, Hebrew)."
> **ltr** — "The text flows from left to right (e.g., English, French)."

**The bidirectional statement — directly relevant to Arabic:**
> "Arabic is mostly written right-to-left, with numerals written left-to-right."

On why Flutter forces the decision at low levels:
> the lowest levels lack default assumptions about text direction to prevent RTL-specific bugs; this prevents "the platform having unexpected left-to-right biases" that typically emerge when engineers overlook RTL considerations during development.

Higher-level widgets use the ambient `Directionality` context, so `Text` inherits direction from parent scope.

### EdgeInsetsDirectional (painting library)
> "An immutable set of offsets in each of the four cardinal directions, but whose horizontal components are dependent on the writing direction."

> "This can be used to indicate padding from the left in TextDirection.ltr text and padding from the right in TextDirection.rtl text without having to be aware of the current text direction."

### Additional official framing (retrieved via search over api.flutter.dev / docs.flutter.dev)
Flutter framework classes are offered in two versions — a **visually-oriented** variant and a **text-direction-dependent** variant. `EdgeInsets` uses top/left/right/bottom; `EdgeInsetsDirectional` uses top/**start**/**end**/bottom, where start and end map to right and left in RTL and left and right in LTR. The stated use case: a paragraph in English is typically left-aligned and indented from the left, while in Arabic it is right-aligned and indented from the right — both covered by `TextAlign.start` and `EdgeInsetsDirectional.start`.
`AlignmentDirectional` indicates an offset from the left in LTR and from the right in RTL without the caller knowing the direction.

## What this supports / refutes

- SUPPORTS the core Arabic checklist item: use the `*Directional` family (`EdgeInsetsDirectional`, `AlignmentDirectional`, `BorderRadiusDirectional`, `PositionedDirectional`) and `TextAlign.start`/`.end` instead of the visual variants. This is officially documented behavior, not community folklore.
- SUPPORTS a HIGH-RISK finding: "Arabic is mostly written right-to-left, **with numerals written left-to-right**" is Flutter's own statement that Arabic is a *bidirectional* case, not a simple mirror. Any UI mixing Arabic labels with numbers (scores, times, jersey numbers, dates, phone numbers) is a bidi layout case, and this is the pitfall class most often missed.
- REFUTES the idea that setting `Locale('ar')` alone gets you RTL correctness: the framework resolves direction through `Directionality`, and the `EdgeInsets` vs `EdgeInsetsDirectional` choice is made per widget by the developer. Locale does not retroactively fix `EdgeInsets.only(left: 16)`.
