# SCRIPE Skill Invocation Priority Graph

Match the incoming task to its exact ordered skill pipeline:

| Task Archetype | Exact Ordered Skill Chain |
|---|---|
| **1. New Full-Stack Feature (with Jira ticket)** | `scripe-superpowers` → `scripe-issue-sync` (`In Progress`) → `scripe-git-pr` (branch) → `scripe-orchestrator` / `scripe-scaffolding` → `scripe-backend` + `scripe-database` + `scripe-frontend` *(micro-committing each compiling slice)* → `scripe-egm-contracts` → `scripe-quality` / `scripe-verification-loop` → `scripe-uat-evidence` → `scripe-git-pr` (12-part PR) → `scripe-issue-sync` (`Code Review`) → `scripe-coderabbit-triage` |
| **2. Production / Runtime Bug Fix** | `scripe-superpowers` → `scripe-issue-sync` → `scripe-git-pr` (branch) → `scripe-root-cause` (repro + trace + sibling sweep + regression test) → `scripe-git-pr` (micro-commits + PR) → `scripe-issue-sync` (`Code Review`) → `scripe-coderabbit-triage` |
| **3. PR Review / CodeRabbit Remediation** | `scripe-coderabbit-triage` → `scripe-issue-sync` (`In Progress`) → `scripe-root-cause` (if deeper bug) → `scripe-git-pr` (fix + test micro-commits + updated PR body) → `scripe-issue-sync` (`Code Review`) |
| **4. Enterprise Multi-Module Swarm** | `scripe-superpowers` → `scripe-swarm` (`/swarm` 11-dept hive) → `scripe-issue-sync` → `scripe-git-pr` (parallel isolated branches + cross-repo PR stack) → `scripe-uat-evidence` → `scripe-coderabbit-triage` |
| **5. Security / RLS / PBAC Hardening** | `scripe-superpowers` → `scripe-issue-sync` → `scripe-git-pr` (`security/` branch, `feat(security):` PR title) → `scripe-security-crypto` + `scripe-security-audit` → `scripe-verification-loop` → `scripe-git-pr` → `scripe-coderabbit-triage` |
| **6. Database Migration / Schema Evolution** | `scripe-superpowers` → `scripe-issue-sync` → `scripe-git-pr` → `scripe-database` (`scripe db add-migration` + `scripe db diff --all-providers` + 2x idempotent seed) → `scripe-git-pr` |
| **7. Module Contract / Docs Sync** | `scripe-egm-contracts` + `scripe-docs` + `archify` (`/archify` SSOT) → `scripe-git-pr` |
