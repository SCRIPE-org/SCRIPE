# Copy to Coordinator/Codex/Antigravity — Joint C1 Contract Freeze

Prerequisite: founder signed SCRIPE-730 six choices; local C0 from Codex and D1 from Antigravity; Party P1 verified SCRIPE-732 with actual DB/ACL/concurrency tests; SCRIPE Jira reconnected and issues audited. If not, mark C1 blocked and only produce a numbered blocker list; do not fabricate a “freeze”.

Read BOTH agents' outputs alongside R3 and current code; reconcile historical RC2/Figma and existing interfaces. For every CRM slice define existing vs new: source-of-truth owner, commands/queries, specific route names from current repo, DTO nullable/validation, permissions, record+tenant row scope, ID references, errors, idempotency, row version, timing/state machine, events/outbox, test fixtures and provider support. Produce `CRM_C1_FROZEN_CONTRACTS.md`, `CRM_CONTRACT_CHANGELOG.md`, `CRM_P0_UI_BACKEND_TRACEABILITY.md`, `CRM_APPROVED_DELIVERY_WAVES.md`, and issue-level acceptance delta in SCRIPE Jira if authorized. Each contract needs both owners acknowledgement and founder decision references.

No cross-module ORM shortcut, shadow Party identity, stale frontend direct API, fake final status, automatic SaaS tenant provisioning on CRM Won, or blind Platform Sales deletion. Explicitly separate rollout of new CRM features from one-writer legacy migration/cutover; block latter until owner authorizes it.

Only after C1 is explicitly accepted start **one** approved vertical slice (normally SCRIPE-733 Lead Create/List with known Party gate) and deliver real FE/BE/E2E evidence before expanding. Do not take instructions “complete all stories” as bypassing Jira gates.
