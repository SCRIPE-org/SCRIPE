# SCRIPE CRM — Gate 0 Founder Approval & Next Execution Coordination

**Date:** 2026-10-27  
**Scope:** Decision ratification intake and documentation/Jira planning handoff, **not** implementation or C1 freeze.  
**Location in local project:** Place this directory (or its constituent files) under `SCRIPE-CRM/13_GATE_0_FOUNDER_DECISIONS_2026-10-27/`; do not overwrite the earlier `R3_READ_FIRST`, `11_GOAL_01_ARGON_DISCOVERY`, or `12_GOAL_02_CODEX_INDEPENDENT_REVIEW` directories.

## Read first
1. `01_FOUNDER_DECISION_RECORD.md` — exact 12 decisions confirmed by founder in conversation, with limits/qualification on recorded signoff.
2. `02_ARGON_GOAL03_FINAL_C1_AND_JIRA_PREPARATION_PROMPT.md` — first next agent prompt; paste into the existing Argon thread/goal.
3. `03_CODEX_FINAL_C1_INDEPENDENT_ACCEPTANCE_PROMPT.md` — use only after Argon delivers C1 Release Candidate and Jira evidence.
4. `04_EXECUTION_GATES_AND_QUALITY_BAR.md` — quality/architecture/security/real-API gates and proof requirements.

## Authority and evidence
- Canonical business decisions: `R3_READ_FIRST/09_PRIMARY_SOURCE_SNAPSHOTS/CRM_P0_DECISION_PACKAGE_RC2.md` + `11_GOAL_01_ARGON_DISCOVERY/00_GOAL_STATUS_AND_EXECUTIVE_DECISIONS.md` (R2).
- Candidate C1: `11_GOAL_01_ARGON_DISCOVERY/06_CRM_C1_CONTRACT_PROPOSAL_AND_DECISION_LOG.md` (R2, **not frozen**).
- Codex findings: `12_GOAL_02_CODEX_INDEPENDENT_REVIEW/`.
- Figma: `Rs52a0iYvSDRIXwFFxb8ug` — visual reference, not product/contract authority.
- Jira: `https://scripe.atlassian.net`, project SCRIPE; previous Argon MCP read 2026-10-27 shows 25 issues (`SCRIPE-723`..`SCRIPE-747`), release gated, 0 sprints; must re-read before writes. Do not use an unrelated Atlassian site.
- Local repository instructions `AGENTS.md` and `.agents/rules` take priority over this portable handoff whenever architecture details conflict; raise contradictions for review rather than silently editing shared Core.

## Run order
1. Give Argon file `02_...PROMPT.md`, accompanied by `01_...DECISION_RECORD.md` and `04_...QUALITY_BAR.md`.
2. Argon produces verified C1 candidate (C1-RC1), confirmed Jira status/ownership, final slim roadmap and change log; no implementation.
3. Give Codex `03_...PROMPT.md`; require independent C1 technical acceptance, not a discovery restart.
4. Argon reconciles any bounded Codex finding once, version-freezes C1 only after passing the evidence checks and **explicitly recorded** approval; then phase-specific Jira and small slices may be authorized.
5. Only then issue one slice brief to Gemini Flash (or other executor). Codex checks code/tests and Argon checks actual UI/Figma/real-API acceptance before each next slice.

**User approval in conversation is a clear choice of recommendations; this file does not purport to be a cryptographic signature, an updated Jira ticket, an executed migration, or operational production acceptance.**
