# CODEX — Prepare isolated integration gate (NO EXECUTION WITHOUT OWNER APPROVAL)

This is NOT authorization to run database containers, migrations, seeding, or database-mutating E2E. Keep the existing backend branch/worktree and uncommitted changes intact. No remote Git, commits, checkout, frontend edits, or database connections/changes.

Use `CONTACTS_BACKEND_CANONICAL_CONTRACTS.md`, current test evidence, latest Antigravity frontend contracts, and project rules. Prepare an executable, minimal `Contacts → CRM Integration Smoke Runbook`, with code-only/read-only checks permitted:

- Discovery: supported provider(s), existing truly isolated ephemeral test harness options, environment variables and tenant/feature/quota configuration required. Never reveal secrets.
- Approval checklist: explicit scratch database/container name, provider, disposable origin, isolated network/credentials, no shared/prod/dev-current DB connections, safe cleanup path and migration scope.
- Runtime smoke cases: authenticated tenant A/B; Person and Organization atomic create; Person same-key replay and conflict; Organization replay after receipt migration; valid/invalid quota; typed name lookup canonical Party IDs; subtype permissions and FLS; cross-tenant 404; safe profile; optional ContactPoint persisted separately and uncertain-outcome recovery; UI picker → API → DB roundtrip; negative use of generic root-only create remains an acknowledged compatibility risk.
- Provider parity: offline SQL/snapshot status is code-only; report exactly which SQL Server/Oracle/Postgres runtime checks are unavailable and what is required for each. Use a single explicitly approved disposable target provider for initial integrated smoke if more efficient; others remain release blockers until verified.
- Durable encrypted Party ID policy: clarify transport token vs physical storage key and current unversioned encryption-key rotation hazard; propose minimal nonbreaking CRM reference decision and staged migration/rotation planning. Don't change current IDs unilaterally.
- ContactPoint retries: audit whether POST has idempotency or uniqueness; prepare a safe reconciliation approach for timeout after a successful commit, including tenant/FLS checks. No blind second write.
- Produce read-only ready-to-run commands/scripts and a report of what must be approved. Do not execute mutating steps until owner says YES to exact isolated environment.

Be honest about tests not run and unrelated suite failures.
