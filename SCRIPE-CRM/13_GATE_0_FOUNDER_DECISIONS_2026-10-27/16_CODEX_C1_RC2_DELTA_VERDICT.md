# Codex C1-RC2 Five-Blocker Delta Verdict

- **Review date:** 2026-10-28 (Africa/Cairo)
- **Candidate reviewed:** `C1-RC2` (`05_CRM_C1_RELEASE_CANDIDATE.md` + `14_C1_WIRE_DTO_CATALOG.md`)
- **Verdict:** **`C1_BLOCKED`**
- **Scope:** Bounded, documentation-led delta review of B1–B5 only. Current source was checked only for the claimed compiled permission/serialization conventions. This is not runtime acceptance and does not freeze C1.

## Review basis

- Read the founder decision record, prior Codex verdict/matrix (`11_`/`12_`), RC2 candidate, DTO catalog, blocker closure matrix, and affected delivery/handoff/progress lines (`08_`/`09_`/`10_`). The confirmed D1–D6 values remain B/B/B/B/B/C; PD-1 and PD-2 are not reopened.
- Read applicable repository API, backend, security, frontend, and UI rules. Droprompt was skipped because the configured helper `C:\Users\seifmoustafa\.codex\scripts\droprompt-brief.ps1` is absent.
- Current root `HEAD`: `7e8a078afdf343fc641699aee254c122e0d27d19`. The root worktree is already dirty and contains Argon edits plus untracked Gate 0 materials. `git status` could not inspect `SCRIPE-Backend` because access to `.git/modules/SCRIPE-Backend` was denied. This review made no Git changes.
- No builds, tests, database work, migrations, Jira writes, or Figma writes were performed. All acceptance cases below remain proposed/not run.

## B1 — D4 visibility and `read_all`: **PASS**

`05_` defines only Owner, assigned Team, and active `CrmRecordManagerGrant` scopes, with tenant and soft-delete filtering before count, search, paging, aggregation, existence checks, and export (`05_` lines 266–278; reports/export at 543–579). Its permission inventory has no `crm.records.read_all` permission and explicitly prohibits adding that fourth path (`05_` lines 240–264, 277). The DTO catalog repeats the three-scope rule for reads and reporting (`14_` lines 26–27, 575–579). The active Flash handoff says never to add `read_all` (`11_GOAL_01_ARGON_DISCOVERY/08_FLASH_IMPLEMENTATION_HANDOFF_TEMPLATE.md` line 46), and the active foundation brief repeats the exact 3-scope predicate (`08_` lines 103–106). The token search found only negative prohibitions and historical remediation notes, not a positive ACL branch.

Permission bridges do not create a D4 exception: `05_` requires the existence checker to deny out-of-scope, foreign-tenant, or deleted records with non-oracle `404` for bridge callers (`05_` lines 261–264). These are normative/proposed controls, not tested behavior.

## B2 — Fixed five-stage set, terminal outcomes, reorder/Party invariant: **FAIL**

The fixed identity set and terminal model are now stated consistently: the five canonical active stage keys are immutable, there are no P0 retirement fields/mutations, and Won/Lost are terminal outcomes (`05_` lines 28, 68, 479, 513–517; `14_` lines 108–109, 543–551; `08_` lines 18, 101; `09_` lines 30, 42). The scoped search found no active `5+` or `>= 2` stage-count rule; those strings occur only as prior-blocker descriptions/remediation history.

The reorder/Party gate is not singular:

1. Signed PD-1 requires Party before entering `default.proposal` (`01_` lines 28–31; `05_` line 27). The normative mutation guard is rank-based: `targetStage.SortOrder >= proposalStage.SortOrder` (`05_` line 491).
2. Reordering permits any distinct positive order so long as at least one early stage remains before Proposal (`05_` lines 515–517; `14_` line 551). It does not require Negotiation to remain after Proposal.
3. Yet the stage request evaluation and pipeline response hard-code `default.negotiation` as Party-required even if its configured order moves before Proposal (`14_` lines 442, 545). The current default-stage table also presents Negotiation as unconditionally gated (`05_` line 477). This conflicts with the rank-based mutation guard and the signed “before Proposal” rule. A frontend using `requiresVerifiedParty` can block a move the server accepts, while a server using only the rank guard can accept a move the DTO declares invalid.
4. The Codex handoff gives a different error order—`403` override before the `422` Party gate—than the normative mutation contract, which checks the Party invariant before override logic (`09_` line 30 vs. `05_` lines 488–494 and `14_` line 442).

The closure matrix adds an order-range mismatch: it says `sortOrder` is a `1..5` contiguous permutation (`15_` line 59), while the normative C1/DTO contract allows distinct positive values (`05_` line 515; `14_` line 551).

**Smallest correction:** Keep the signed PD-1 rule: Party is required when the target’s configured order is at or after the Proposal order. Remove the unconditional Negotiation key exception from the transition guard and `requiresVerifiedParty`; qualify the default Negotiation row as gated because of its current default order; align the handoff error order; and change the closure matrix’s range claim to match the chosen normative ordering rule. Alternatively, explicitly constrain reorder rules so Negotiation cannot move before Proposal, but that is a tighter configuration contract than the current spec and must be made explicit throughout.

## B3 — `ENG-OPEN-01`, permission bridges, and no-Core boundary: **FAIL**

The permission design itself is singular and matches the compiled convention by reasoning: HTTP `.read`/write permissions remain separate from polymorphic `.view`/`.update` bridges; the contract names 27 HTTP and five bridge definitions, provides `DefaultRoles`, confines `crm.contacts.update` to CustomFields values, and states both denial cases (`05_` lines 240–264; `08_` line 104; `10_` line 50). Source confirms `PermissionDefinition` supports `DefaultRoles` (`PermissionDefinition.cs` lines 24–35), `IModulePermissionProvider` is the provider contract (lines 12–25), `RoleAndAdminSeeder` consumes provider definitions and role names (lines 489–520), `EntityReadAuthorizer` requires `{PermissionResource}.view` (line 82), and the CustomFields write validator requires `{PermissionResource}.update` (line 86). The Plugins provider demonstrates a distinct update permission limited to custom-field values rather than entity settings (`PluginsPermissionProvider.cs` lines 47–54). This is source-backed reasoning only; the proposed CRM provider has not been compiled or tested.

The **no-Core-edit** claim is contradicted by the seam placement. `05_` calls `ICrmPartyReadService` and `ICrmPartyWriteFacade` new proposed contracts under `Core.Application.Abstractions/Crm/` (`05_` lines 94–102), while the active implementation brief forbids all `SCRIPE-Backend/src/Core/**` paths and says Option A requires zero Core edits (`08_` line 95); `10_` repeats that zero-Core claim (line 50). These are concrete additive Core files, not just leaving the compiled permission handler unchanged. The C1 documents do not delimit “zero Core edits” to authorization code, so the execution boundary remains contradictory.

**Smallest correction:** Either amend the implementation boundary to permit only the named additive `Core.Application.Abstractions.Crm` seam files while expressly forbidding edits to compiled authorization/CustomFields/Core behavior, or redesign the Party seam and document a dependency-valid no-Core implementation. Until the route is explicit, do not state that Option A is a no-Core-edit contract.

## B4 — Immutable transition-time history snapshots: **PASS**

Storage includes `PipelineVersion`, stage keys, nullable from-label snapshots only for `Created`, and required to-label snapshots; it is append-only and saved with the Opportunity mutation (`05_` lines 67, 481–487). The rules cover creation, adjacent/skip/backward movement, Won/Lost close, and reopen, including the terminal outcome labels (`05_` lines 483–487). The response DTO exposes all four EN/AR snapshots and `pipelineVersion` with matching nullability (`14_` lines 456–473). Rename/reorder preserves prior history (`05_` lines 518–520). This verifies the proposed contract, not runtime persistence.

**Non-blocking closure-matrix drift:** `15_` lines 100–109 reports `nvarchar(100)` while `05_` line 67 specifies max length 120, and its terminal Arabic labels differ from `05_` line 486 / `14_` line 467. Align the summary with the normative C1/DTO values; no missing snapshot field remains in the normative contract.

## B5 — Typed P0 wire DTOs and cross-document mapping: **PASS**

The normative catalog defines shared serialization/null/FLS behavior, pagination/error envelopes, encrypted IDs including nested references, row-version encoding, idempotency/replay and version-evolution rules (`14_` lines 12–20, 22–40, 42–64, 66–86). It defines the Party purpose and FLS boundary without caller-supplied actor identity (`14_` lines 123–128), then supplies per-route request/response schemas and enums across the route families. A sample cross-document mapping is consistent: the C1 route table maps `POST /api/v1/crm/opportunities/{id}/stage` to `EP-OPPORTUNITIES-STAGE` (`05_` line 324); the DTO catalog defines its request, response, concurrency token, and history entry (`14_` lines 440–455); the visual behavior maps Figma Kanban `#8:2` to five active columns, explicit close dialogs, keyboard move action, accessible announcement, and recovery on `403`/`409`/`422` (`05_` line 608; `08_` lines 33, 47). Figma remains visual reference, not policy.

The wire contract is documented, not compiled or accepted at runtime. A non-blocking summary mismatch remains: `15_` line 131 says the idempotency key permits `1..128` characters, while normative `14_` line 74 requires `8..128`; `15_` line 134 also lists Party purpose names that differ from `05_` line 102 / `14_` line 127. Correct the closure summary; keep `14_` normative.

## Disposition

`C1_BLOCKED` is driven by B2’s conflicting reorder/Party-gate contract and B3’s contradictory no-Core boundary. B1, B4, and B5 pass as documented contracts. The stale `15_` summaries are documentation corrections, not additional architecture priorities. The smallest re-review is limited to the B2 alignment, B3 boundary clarification, and matching edits to affected handoff/closure lines.

No `C1-v1.0 FROZEN` action is proposed. If a later delta is approvable, the founder’s separate explicit freeze authorization remains the required next step before implementation; this report is not that authorization. No D/PD re-signature is requested.
