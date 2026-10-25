# Files and Rules Changed

## Generator

- `SCRIPE-Dev-Tools/scripe-cli/templates/backend/module/DbContext.cs.hbs` — ADR-011 ownership override, documented at the generated context.
- `SCRIPE-Dev-Tools/scripe-cli/src/generators/backend/feature-generator.ts` — safe source preflight for existing module migration ownership before DDD feature writes.
- `SCRIPE-Dev-Tools/scripe-cli/tests/shared-foundations-adr011.test.ts` — generated ownership and negative no-partial-output tests.
- `SCRIPE-Dev-Tools/scripe-cli/tests/shared-foundations-lookup-template.test.ts` — test fixtures now represent ADR-011-compliant modules.
- `SCRIPE-Dev-Tools/scripe-cli/tests/codegen-parity.test.ts` — parity fixture declares migration ownership.
- `SCRIPE-Dev-Tools/scripe-codegen/src/templates/generated-templates.ts` — refreshed 110-template bundle, including the CLI DbContext template change.
- `SCRIPE-Dev-Tools/scripe-codegen/tests/golden.test.ts` — pure-renderer assertion for ADR-011 ownership parity.
- `SCRIPE-Dev-Tools/scripe-cli/docs/shared-foundations-generation.md` — corrected ADR-011 status, migration instructions and capability table.

## Shared governance and delivery

- `.agents/rules/shared-foundations-generation.md` — corrected migration ownership rule; existing root `AGENTS.md` already links this shared rule and was not expanded with duplicated pages.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/REPORT_INDEX.md` — links the current completion bundle.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/08_GENERATOR_COMPLETION_2026-10-24/` — seven requested concise reports.

No accepted ADR, Agent A runtime file, live module, Party-owned source, frontend runtime or Studio code was changed. Repository metadata reports the Dev Tools nested Git checkout as inaccessible here; file attribution is based on the exact paths edited in the authorized workspace, not a clean Git status claim.
