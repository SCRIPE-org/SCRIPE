# SCRIPE Contacts — Architecture-First Closure (2026-10-12)

## Why this assignment exists
The real RUN2 browser tests revealed a **specific interoperability defect**: browser sends an encrypted canonical Party ID, while the ContactPoint creation request binds PartyId as a raw `Guid` and returns HTTP 400. The prior test of a partial-save recovery banner does **not** demonstrate successful ContactPoint persistence. The captured `PARTY_REAL_API_TRAFFIC.json` contains 38 recorded requests but no ContactPoints entry or 403/422 evidence; reported 11/11 pass covers other workflows, not this full acceptance gate. The latest backend handoff verifies the RUN2 environment but does not prove this fix.

## Priority and ownership
- **Codex / Backend first:** discover actual local rules and CLI, trace existing encrypted-ID boundary conventions, fix ContactPoint safely, audit PartyKernel-related architectural breaches, prove positive/negative HTTP + database results, hand off the contract.
- **Antigravity / Frontend parallel:** discover frontend rules and CLI, audit Contacts UI/ViewModels/Repository/Service/API layers and real test harness, fix independent architectural breaches; adopt **verified** backend ContactPoint contract only after Codex provides it; rerun unmocked real-browser acceptance.
- Preserve all existing local work. No Git commits, pushes, pulls, fetches, branch switches, rebases, stashes, resets, PRs, or writes outside isolated local RUN2 unless separately approved.
- Read local `AGENTS.md` and nested rule files in the actual worktrees. This document is **not** the authority over repository rules; source code and currently active local rules win over old Markdown plans.
- Keep Odoo research, broad CRM changes, and new product features **out** of this bounded closure. Audit adjacent code for patterns; do not expand into mass refactors.

## IDs: the architectural hypothesis to VERIFY, not blindly impose
Public HTTP should accept the canonical **encrypted** Party identifier; presentation/boundary adapters decode/validate through the sanctioned shared ID abstraction; Application commands/handlers receive the correctly typed internal identifier according to existing CQRS contracts; Domain and Infrastructure never need to know about HTTP tokens. Every handler/repository still checks the authenticated tenant and permission/field policy. Examine existing Party, PartyRelationship, PartyRole and similar endpoints before selecting the actual implementation pattern. **Do not create ad-hoc decryption or expose raw GUIDs to the browser.** Preserve compatibility with legitimate consumers and existing API ID stability.

The user specifically asks **not** to encrypt a normal standalone string business identifier simply because it is named `PartyId`; and **not** to leave a database GUID unprotected merely because another property happens to be called `Id`. Require a field-by-field source audit before choosing DTO and cryptographic changes.

## Required finish gate
Positive ContactPoint phone/email create, read, and reload persistence (no HTTP 400), authorization/tenant/FLS negative tests, same-intent network timeout/retry behavior that cannot silently double-attach, and a real, non-mocked browser E2E suite with complete sanitized HTTP evidence. Separate known deferred items: phone/email *search*, corporate representatives, legacy generic Party create, long-lived encrypted reference/key rotation, SQL Server and Oracle provider parity.

## Artifact contents
- `01_CODEX_BACKEND_PROMPT.md` — Codex execution contract.
- `02_ANTIGRAVITY_FRONTEND_PROMPT.md` — Antigravity execution contract.
- `03_ACCEPTANCE_AND_EVIDENCE_MATRIX.md` — cross-agent, release-quality evidence matrix.
- `04_ID_SEMANTICS_AUDIT_PROTOCOL.md` — field-by-field distinction: DB `Id` vs `PartyId` FK vs plain string business identifier vs encrypted public token.
- `05_RULES_CLI_EXECUTION_STANDARD.md` — real repository rule discovery, SCRIPE CLI-first discipline, scoped architecture enforcement.
