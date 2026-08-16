# Apple — bitcode deprecated in Xcode 14 (a non-issue in 2026)

- URL: https://developer.apple.com/documentation/xcode-release-notes/xcode-14-release-notes
- Machine-readable source actually retrieved: https://developer.apple.com/tutorials/data/documentation/xcode-release-notes/xcode-14-release-notes.json
- Retrieved: 2026-08-16
- Type: official-docs (Apple, platform vendor)
- Credibility (1-5): 5 — Apple's own release notes, the definitive statement.
- Recency: Xcode 14 shipped September 2022. Retrieved 2026-08-16; the notes are unchanged.
- Bias: none.

## Retrieval note

`developer.apple.com` renders as a JavaScript SPA, so an HTML fetch returns only the page title.
The content was retrieved from Apple's own documentation JSON API endpoint
(`/tutorials/data/documentation/...json`), which is what the SPA itself consumes. Quotes below are the
exact `text` values from that JSON, under the `Deprecations` heading.

## Verbatim quotes

Xcode 14 release notes, **Deprecations**:

> "Starting with Xcode 14, bitcode is no longer required for watchOS and tvOS applications, and the App Store no longer accepts bitcode submissions from Xcode 14."

> "Xcode no longer builds bitcode by default and generates a warning message if a project explicitly enables bitcode: “Building with bitcode is deprecated. Please update your project and/or target settings to disable bitcode.” The capability to build with bitcode will be removed in a future Xcode release. IPAs that contain bitcode will have the bitcode stripped before being submitted to the App Store. Debug symbols can only be downloaded from App Store Connect / TestFlight for existing bitcode submissions and are no longer available for submissions made with Xcode 14. (86118779)"

Separately, in the same notes under a later **Deprecations** heading:

> "Because bitcode is now deprecated, builds for iOS, tvOS, and watchOS no longer include bitcode by default. (87590506)"

## Corroboration from the Flutter side

I grepped the raw source of `sites/docs/src/content/deployment/ios.md` in flutter/website `main`
(16,975 characters) for the string `bitcode`: **zero matches.** Flutter's current iOS release documentation
does not mention bitcode at all.

There is a closed Flutter tracking issue for removal:
https://github.com/flutter/flutter/issues/105501 — "[iOS] Remove bitcode support"
(located via search; issue title verbatim from search results, body not fetched — see "could not verify").

## ANSWER to the brief

> "iOS bitcode: verify its CURRENT status. This is likely a non-issue in 2026; state it plainly."

**Confirmed non-issue.** Stated plainly:

Bitcode has been deprecated since Xcode 14 (September 2022). The App Store has not accepted bitcode
submissions since Xcode 14. Xcode has not built bitcode by default since Xcode 14. Any bitcode present in
an IPA is stripped at submission. Flutter's iOS deployment documentation does not mention bitcode.

**There is no bitcode action item for a Flutter app in 2026.** If a build configuration or a CI script still
sets `ENABLE_BITCODE=YES`, remove it — not for security, but because it produces a deprecation warning and
may break on a future Xcode. Any 2026 security checklist that contains a bitcode line item is copied from
pre-2022 material and should be treated as evidence that the rest of that checklist is stale too.

## What this supports / refutes

- REFUTES the inclusion of bitcode in any current mobile hardening checklist.
- SUPPORTS using "does this checklist mention bitcode?" as a quick staleness detector for third-party
  Flutter security guides.
