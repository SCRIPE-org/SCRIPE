# RC1 changelog

- Cloned the existing 2026-10-08 Phase 1 source pack (55 Markdown reference/analysis files plus manifest) without changing approved founder ADR content.
- Added live GitHub rebase: Monorepo `5939b69`, Backend `0adcae55`, Frontend `102d521`, Monorepo-pinned Backend `43fe62e`, Frontend `d4fd986`.
- Recorded two open Frontend PRs (#57 to main; #61 to a feature branch), large PR #57 blast radius, TypeScript failures at `src/core/crud/customFieldsExtension.tsx:623`/`:647`, and Vercel failure.
- Recorded backend main's non-green observed combined status and updated .NET10 / Next16 actual manifests against stale governance version references.
- Converted cross-cutting roadmap to implementation-sized slices with explicit agent isolation, test/rollout/security gates and separate CRM migration audit.
- Added ready-to-paste Codex Party Backend first PR mission and Frontend CI repair mission; added read-only CRM audit prompt.
- No code/migration/CI changes performed as part of creation of this source pack; no invented production verification.
