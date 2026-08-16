# Arabic font coverage — Roboto does not cover Arabic; Noto Naskh Arabic is the fallback
- URL: https://github.com/flutter/engine/pull/21974
- URL: https://github.com/google/fonts/issues/10442
- Retrieved: 2026-08-16
- Type: github (one first-party Flutter engine PR; one Google Fonts issue)
- Credibility (1-5): 5 for the merged engine PR (first-party, merged code); 3 for the google/fonts feature request (open request, reporter's characterization)
- Recency: PR merged **October 19, 2020**; issue created **April 17, 2026**, still **open**
- Bias: engine PR none; the fonts issue is a user feature request with an aesthetic argument.

## Verbatim quotes

### flutter/engine PR #21974 (MERGED)
Title:
> "Specify the Noto Naskh Arabic font to get consistent results in tests using Arabic characters"

Status: **Merged on October 19, 2020**. References flutter/flutter#68493.

Key change: font family configuration updated from a single `"Roboto"` entry to `{"Roboto", "Noto Naskh Arabic"}`, ensuring consistent text metrics across test environments when handling Arabic script.

Reviewer rationale retrieved:
> "Skia font manager for Apple platforms uses Core Text APIs that may not yield the same text metrics as the libraries used on Linux."

### google/fonts issue #10442 (OPEN)
Title:
> "[Feature Request] Supporting Material 3 Expressive variable axes in Arabic (Roboto Flex/Google Sans)"

On what happens when a device switches to Arabic, the reporter states Noto Naskh Arabic is
> "totally static and hasn't really been updated in years"

and that as a result
> "the UI becomes static compared to the Latin version, which breaks the core Material 3 promise"

Assignee: @aaronbell. Labels: API/Website/Platform, Request, Tools/workflow/repo.

## What this supports / refutes

- **CONFIRMS Roboto does not cover Arabic.** The Flutter engine itself had to add `"Noto Naskh Arabic"` alongside `"Roboto"` to render Arabic consistently. This is first-party, merged evidence — the strongest available form for this claim.
- CONFIRMS the fallback font Android/Flutter reaches for is **Noto Naskh Arabic**.
- CONFIRMS a real 2026 M3 limitation: Material 3 Expressive's variable-axis typography (Roboto Flex / Google Sans) **has no Arabic equivalent**, so an M3-Expressive-styled app degrades to a static face in Arabic. Filed 2026-04-17, still open at retrieval — i.e. **unfixed as of now**.
- ACTIONABLE: do not rely on the default text theme for Arabic. Ship an explicit Arabic-capable family (or `fontFamilyFallback`) so typography is a deliberate choice on both locales, and do not design a type system whose identity depends on variable axes that Arabic cannot render.
- CROSS-LINK: the same PR quote ("Core Text APIs that may not yield the same text metrics as the libraries used on Linux") is independent first-party confirmation of the golden-test platform problem in source 113.
