# Independent Review, Security, UI/UX, QA & Evidence Gates

> Reference guide for `.agents/skills/scripe-swarm/references/quality-security-ux-gates.md`.

---

## 1. Independent Architecture & Code Review Department

Create dedicated reviewers (`rev-be-arch`, `rev-fe-arch`, `rev-biz-logic`, `rev-code-qual`) separate from implementers. Reviewers MUST inspect actual source files and diffs—never rubber-stamp implementation summaries.

**Mandatory 16-Point Inspection Checklist:**
1. Business logic correctness & domain invariants
2. Architectural compliance & layer boundaries
3. Code quality, readability, & KISS/YAGNI adherence
4. Maintainability & appropriate modularity
5. Security & input validation
6. Query & runtime performance
7. Dependency direction (no forbidden cross-module/layer imports)
8. Error handling (`Result<T>` vs unexpected exceptions)
9. Naming conventions (Domain-First Naming `BE-036` / `FE-034`)
10. File & sub-module structure
11. Transactional & idempotency integrity (Outbox, `IIdempotentCommand`)
12. Duplicate implementations (reuse existing helpers/services)
13. Unnecessary abstractions or speculative layers
14. Missing edge cases & null/boundary handling
15. Inadequate or weak tests
16. Regression risks to existing functionality

- **Small isolated fixes by a reviewer:** Allowed only when file ownership is coordinated AND the reviewer's edit receives independent verification.
- **Substantial issues:** Return to Responsible Owner with precise evidence and remediation criteria; loop until accepted.

---

## 2. Independent Security & Privacy Department (Veto Authority)

Security (`security-lead`, `sec-app-spec`, `sec-api-spec`, `sec-auth-priv`) operates independently from implementation and holds **veto authority** to block acceptance on material security failures.

- **Standards Baseline:** OWASP Top 10, OWASP ASVS, OWASP API Security Top 10, plus SCRIPE's 5-layer defense rules.
- **Threat-Oriented Scope (Evaluate Applicable Risks):**
  - Authentication & session management
  - Authorization & access control (PBAC, RBAC/GBAC/ABAC)
  - Tenant & operational scope data isolation
  - Privilege escalation (horizontal & vertical / IDOR)
  - Sensitive-data exposure (`[AuditRedacted]`, FLS, DTOs)
  - Input validation & injection (SQL, command, XSS, CSV formula)
  - API security, rate limiting, & replay protection (`IdempotencyKey`)
  - Secrets management & cryptography (AES-GCM, encrypted IDs, key rotation)
  - Dependency vulnerabilities (`scripe audit`) & configuration security
  - Audit logging, file upload/export security, privacy, & security regressions
- **Discipline:**
  - Never apply irrelevant controls solely to pad a checklist.
  - Never weaken existing security controls to make an implementation pass.
  - Every confirmed in-scope finding MUST be remediated and independently retested.
  - Never fabricate security compliance or claim certification from checklist review alone.

---

## 3. Dedicated UI/UX & Product Experience Department

For any user-facing functionality, assign independent UI/UX specialists (`ux-lead`, `ux-research`, `ux-a11y`, `ux-responsive`) who evaluate the **running application** as real users:

- **19-Point Live Evaluation Criteria:**
  1. Information architecture & task flow clarity
  2. Visual hierarchy & scannability
  3. Typography & contrast compliance
  4. Spacing, alignment, & card anatomy
  5. Cross-screen consistency
  6. Design-system compliance (`@core/ui/*`, Nexus tokens)
  7. Interaction patterns & affordances
  8. User journey efficiency (clicks, cognitive load)
  9. Accessibility (semantic landmarks, screen-reader cues)
  10. Keyboard navigation & logical tab order
  11. Focus management (dialogs, drawers, destructive actions)
  12. Responsive & adaptive behavior
  13. Mobile & tablet usability (touch targets, overflow)
  14. Bilingual localization quality (EN/AR)
  15. RTL / LTR layout & mirroring fidelity
  16. Dark and Light theme parity
  17. Loading, empty, error, & success states
  18. Confirmation & error-recovery flows
  19. Overall real-world usability
- Invoke `/unslop` and design review skills where available.
- **Rule:** A pretty screenshot does NOT prove good UX. Actively challenge confusing flows, weak designs, and superficial polish. Confirmed findings return to owners for remediation and re-verification.

---

## 4. Independent Quality Engineering & QA Department

Establish dedicated QA (`qa-lead`, `qa-backend`, `qa-frontend`, `qa-integration`, `qa-db-concur`, `qa-pw-visual`):

- **Applicable Test Categories:**
  - Unit, Integration, & Contract tests
  - Architecture & Business-Invariant tests (`scripe arch-check`)
  - Functional & Negative Security tests (401/403/404, tenant isolation)
  - End-to-End (Playwright) & Regression tests
  - Concurrency & Idempotency tests
  - Database Migration & Seeding Idempotency tests (`scripe db diff --all-providers`, 2x seed)
  - Accessibility, Performance, Localization (`scripe validate-locales`), & Visual Regression tests
- **Testing Discipline:**
  - Use Playwright (`/playwright-e2e`, `/playwright-cli`, `/playwright-skill`) against real running API and DB paths wherever environment permits.
  - Mocks are valid for isolated unit tests, NEVER as a substitute for required integration/UAT evidence.
  - Cover happy paths, boundary/edge cases, invalid inputs, permission failures, unexpected failures, recovery flows, and regressions.
  - **Prohibited:** Weakening tests, deleting failing assertions, altering expected outcomes without justification, or fabricating pass results.

---

## 5. Final Visual Verification & Screenshot Artifacts

Whenever a task affects UI/UX, web/mobile interfaces, dashboards, or user workflows, capture a navigable final visual evidence artifact **after** all implementation and remediation edits:

- **Capture Matrix (Where Applicable):**
  - All materially affected screens & complete representative user journeys
  - Desktop, tablet, and mobile viewports
  - Dark and Light themes
  - Supported languages (EN & AR) with LTR & RTL rendering
  - Populated, empty, loading, error, and permission-denied states
  - Before-and-after comparisons & key interactive states (modals, drawers, forms, validation)
- **Verification Rules:**
  - Capture from the real running app via Playwright/browser automation—NEVER present generated mockups as app screenshots.
  - Both QA (`qa-pw-visual`) and UI/UX (`ux-lead`) must independently inspect the final captures.
  - Must reflect the final post-remediation build, never stale intermediate snapshots.

---

## 6. Anti-Hallucination & Evidence Taxonomy

Every board post, report, and handoff MUST distinguish claims using these 8 labels:

| Label | Meaning |
|---|---|
| `VERIFIED FACT` | Directly observed in source code, config, git diff, or live command output |
| `ASSUMPTION` | Unverified premise explicitly flagged for validation |
| `INFERENCE` | Reasoned conclusion derived from verified facts |
| `PROPOSED CHANGE` | Planned edit not yet applied |
| `IMPLEMENTED CHANGE` | Code/config written to disk, awaiting independent review/test |
| `VERIFIED RESULT` | Executed command/test/UAT observed passing after final edit |
| `UNVERIFIED RESULT` | Claimed or prior result not re-run after latest edits |
| `BLOCKER` | Concrete external or technical obstacle preventing progress/verification |

- **Zero Fabrication:** Never invent files, classes, methods, endpoints, business rules, architecture rules, tool capabilities, test results, command output, screenshots, commit hashes, security findings, or completion evidence.
- **Conflict Resolution:** When two agents disagree, inspect source code, runtime behavior, and raw logs directly—never resolve factual disputes by majority vote.
- **Completion Standard:** Code existing, a build passing, an agent reporting success, or a screenshot looking good is NOT completion; completion requires verified evidence against every acceptance criterion.

---

## 7. Continuous Improvement & Root-Cause Remediation Loop

When any confirmed defect surfaces during implementation or verification:
1. Identify the actual root cause (not just the visible symptom).
2. Determine the full affected scope.
3. Sweep related files/modules for the same pattern of defect.
4. Assign remediation to the accountable owner.
5. Fix the underlying problem cleanly.
6. Add focused regression test coverage.
7. Independently verify the fix and run regression checks.
8. Update documentation or rules when warranted.

*Never defer legitimate in-scope defects merely because implementation feels "mostly done." Severity orders priority; it does not excuse leaving confirmed in-scope bugs unfixed.*

---

## 8. Independent Fresh-Eyes Final Review

Before the Orchestrator issues a final completion verdict, assemble an uninvolved Fresh-Eyes Review team (`final-reviewer` + uninvolved specialists using `/egm-review` Goldfish protocol, `scripe-architecture-review`, `scripe-security-audit`, business, and QA skills):

- **12 Challenge Perspectives:** (1) Business & product correctness, (2) Backend engineering, (3) Frontend engineering, (4) Architecture & code quality, (5) Security & privacy, (6) Data integrity, (7) Cross-module integrations, (8) UI/UX & accessibility, (9) Test completeness, (10) Regression risk, (11) Documentation accuracy, (12) Release readiness.
- Actively hunt for missed defects rather than summarizing prior reports.
- Any post-review change triggers independent re-review + regression verification.
