# "Right to Left (RTL) in Flutter Apps: The Developer's Guide" — LeanCode
- URL: https://leancode.co/blog/right-to-left-in-flutter-app
- Retrieved: 2026-08-16
- Type: vendor-blog (LeanCode — the consultancy that also publishes the `patrol` package, source 94)
- Credibility (1-5): 4 — established Flutter consultancy, named engineer author, technically specific and checkable against the API docs
- Recency: Published **Mar 20, 2023** — the oldest source in the RTL set; APIs quoted are stable, but this predates Flutter's 2026 releases
- Bias: LeanCode sells Flutter consulting; content marketing. Low distortion risk on API facts.

## Verbatim quotes

Author: **Jan Lewandowski**, Mobile Flutter Developer.

The directional widget family — the complete set:
> "Padding( padding: EdgeInsetsDirectional.only(end: 10), child: RedBox(), )"
> "Align( alignment: AlignmentDirectional.centerEnd, child: RedBox(), )"
> "PositionedDirectional( start: 50, child: RedBox(), )"
> "BorderRadiusDirectional.only(topStart: Radius.circular(10))"

Icon mirroring:
Material icons are "automatically handled by Icon widget based on directionality." The `Icon` widget supports a `matchTextDirection` parameter.

**On images — the parameter default that causes the bug:**
> "they have a _matchTextDirection_ parameter that defaults to _false_, for every graphic that you want to display flipped in RTL"

Directionality:
> "Directionality widget...requires only two arguments: _child_ and textDirection enum"

Locale setup:
> "supportedLocales and localizationsDelegates as MaterialApp parameters, and specify an RTL locale"

## What this supports / refutes

- ADDS two directional widgets that the official RTL API pages I retrieved did not surface: **`PositionedDirectional`** (for `Stack` children — `Positioned` itself is NOT direction-aware) and **`BorderRadiusDirectional`** (`topStart`/`topEnd`). These are the two most commonly missed, because `Positioned` and `BorderRadius` look innocuous.
- **HIGH-VALUE PITFALL:** `matchTextDirection` **defaults to `false`** on images. Material `Icon`s largely handle themselves; `Image`/`AssetImage`/decorative SVGs do **not** flip unless you opt in. Any directional custom asset (arrows, chevrons, progress chevrons, tactics-board direction-of-play markers) will point the wrong way in Arabic silently.
- HONEST LIMITATION: the article contains **no guidance on testing RTL** and gives no pitfalls list of its own. The RTL testing strategy in this research is not sourced from here.
- CROSS-CHECK NOTE: I attempted to fetch `https://api.flutter.dev/flutter/widgets/Icon/matchTextDirection.html` to verify the default from a first-party source and it returned **HTTP 404 — FETCH FAILED**. The `matchTextDirection: false` default for images is therefore currently supported by **this vendor source only** and should be treated as probable-but-unverified against first-party docs.
