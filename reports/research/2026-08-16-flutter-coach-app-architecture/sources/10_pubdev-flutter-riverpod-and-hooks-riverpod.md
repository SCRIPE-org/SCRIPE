# pub.dev — flutter_riverpod and hooks_riverpod
- URL: https://pub.dev/packages/flutter_riverpod , https://pub.dev/packages/hooks_riverpod , https://pub.dev/api/packages/hooks_riverpod
- Retrieved: 2026-08-16
- Type: package-registry
- Credibility (1-5): 5 for version/date; **3 for the flutter_riverpod download figure** (see caveat)
- Recency: both at 3.4.2, published 2026-07-28
- Bias: none material.

## Verbatim / recorded registry facts

### flutter_riverpod (the apples-to-apples comparator for flutter_bloc)
**Current version: 3.4.2** (published 2026-07-28; page displayed "19 days ago")
- **Likes: 2.9k**
- **Pub Points: 140**
- **Downloads: 2.78M** — see caveat below

### hooks_riverpod
**Current version: 3.4.2**
**Published: `2026-07-28T19:54:43.370401Z`**
- **Likes: 931**
- **Pub Points: 150**
- **Weekly Downloads: 432k**

Shared description:
> "A reactive caching and data-binding framework"

## CAVEAT — recorded honestly, do not over-trust this one number
On the flutter_riverpod page the extraction located the heading "Weekly Downloads" but could not bind a figure directly beneath it; the figure **2.78M** was read from the scoring/metadata section. pub.dev's headline downloads metric is weekly, so 2.78M is *most likely* the weekly figure and is consistent with riverpod core's 2.85M weekly (core = flutter_riverpod + hooks_riverpod + pure-Dart users). But I did not get an unambiguous label-to-value binding. **Treat "flutter_riverpod ≈ 2.78M weekly downloads" as high-confidence-but-not-certain.** The two other Riverpod figures (core 2.85M weekly, hooks 432k weekly) were unambiguously labelled.

## What this supports / refutes
- SUPPORTS H2 on the download axis: flutter_riverpod ≈ 2.78M weekly vs flutter_bloc 1.81M weekly — Riverpod's Flutter binding is pulled roughly **1.5×** as often as bloc's.
- REFUTES H2 on the endorsement axis: flutter_riverpod 2.9k likes vs flutter_bloc 8,007 likes — bloc has ~2.8× the cumulative community endorsement. Note likes never decay, so this is partly a legacy-of-age artifact; downloads are the more current signal, likes the more sentiment-weighted one. **The two headline metrics point in opposite directions**, which is why no clean "overtaken" verdict is available.
- flutter_riverpod scores 140 pub points vs flutter_bloc's 160 and riverpod core's 160.
- hooks_riverpod (931 likes, 432k weekly) is a clear minority path — the flutter_hooks-based variant is not the mainstream Riverpod entry point.
