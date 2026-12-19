# The 12-Part Gold-Standard PR Anatomy

Modeled directly on SCRIPE's highest-signal PRs: `SCRIPE-Frontend#200`, `SCRIPE-Backend#221`, `SCRIPE-Backend#234`, and `SCRIPE-Backend#217`.

---

## Section-by-Section Rubric

### 1. Merge-First Prerequisite Banner *(Conditional)*
Include a prominent blockquote (`> **⚠️ Merge-First Prerequisite (...):**`) ONLY if another PR (e.g., `FE #214` lockfile repair or `BE #234` CPM repair) must be merged into `development` before this PR's merge-preview CI turns green. State the exact PR link, SHA, and why.

### 2. Executive Takeaway ("Read This First")
A dense, crystal-clear paragraph inside a blockquote answering:
- **What** this PR delivers + **Jira key / Parent Epic / WP-ID** (if applicable).
- **Exact HEAD SHA** (e.g., `f70c64fe1` or `d61670ea9`) and whether it is frozen/reviewed.
- **Architectural & security essence**: exact modules, contracts, invariants enforced, and edge cases solved.
- **Review/CI posture**: e.g., CodeRabbit thread count resolved vs. pending, peer reviews cleared.

### 3. Zero Scope Creep / Sibling Compatibility Guarantee
Bullet list or compact summary proving disciplined boundaries:
- Total files added/modified/deleted (`N` files, `+X / -Y`).
- Explicit list of things **NOT** touched (`0` migrations, `0` new npm/NuGet dependencies, `0` unrelated UI redesigns).
- Overlap check against open sibling PRs in the same repo (`0` file overlaps, or exact conflict/rebase note like `PublishTenantBrandingCommandHandler.cs` in `BE #217` vs `BE #219`).

### 4. What Changed at a Glance (Before vs. After)
Mandatory 3-column Markdown table:
```markdown
| Dimension | Before This PR (`origin/development @ <base-sha>`) | After This PR (`<head-sha>`) |
|---|---|---|
```
Every row compares concrete runtime/architectural behavior before and after — never generic fluff.

### 5. Mermaid Diagrams & Charts *(Mandatory by Default)*
Include **at least 1 Mermaid diagram** on every PR (even 1-line hotfixes like `BE #234` use a crisp `flowchart LR`, while complex contracts like `FE #200` use 2 charts: `flowchart TD` + `stateDiagram-v2`):

| Change Type | Recommended Mermaid Chart(s) |
|---|---|
| **Precedence / Auth / Validation Pipeline** | `flowchart TD` (decision tree) + `sequenceDiagram` (request/cookie hops) |
| **Lifecycle / Workflow / Query UI State** | `flowchart TD` (precedence) + `stateDiagram-v2` (transitions & resets) |
| **Bug Fix / Root-Cause / Dependency Repair** | `flowchart LR` (`Broken State -> Root-Cause Fix -> Verified Invariant -> Unblocked Stack`) |
| **Schema / Multi-DB / Module Boundaries** | `erDiagram` or `flowchart LR` showing schema/outbox/contract isolation |

> Only omit Mermaid via `--allow-no-mermaid` on pure 1-word typo or formatting-only edits.

---

## Gold-Standard Visual Density Benchmark (`FE #200` & `BE #221`)

Target **1–2 Mermaid diagrams + 3–4 structured Markdown tables** per PR so a reviewer understands everything at a glance:
1. **Table 1:** `What Changed at a Glance` (`Dimension | Before This PR | After This PR`)
2. **Table 2:** `File Inventory` (`File / Layer | Change | Purpose`)
3. **Table 3:** `Cross-Repository PR Stack & Merge Order` (`Order | Repository | PR | Tracking / Role | Status`)
4. **Table 4:** `Independent Peer Review Verdicts` (`Reviewer | HEAD SHA | Verdict | Scope Verified`)

Compact exemplar pattern:
```markdown
| Dimension | Before This PR (`origin/development @ 1a28a5c16`) | After This PR (`f70c64fe1`) |
|---|---|---|
| **Precedence Gate** | `isEmpty` ran before readiness/denial gates | `!isContextReady` -> `isDenied` -> `isScopeSwitching` -> `403` -> `isEmpty` |
```
```mermaid
flowchart TD
  Start["Query Hook"] --> Ready{"isContextReady?"}
  Ready -- No --> Wait["waiting-context"]
  Ready -- Yes --> Denied{"isDenied?"}
  Denied -- Yes --> Deny["denied"]
```

### 6. Grouped Commit Walkthrough
List every commit in chronological order using `<sha9> — <commit message>` grouped under logical headings (e.g., Initial Implementation, Security Hardening, CodeRabbit R1–R2 Fixes).

### 7. File Inventory & Cross-Repository PR Stack
- Compact inventory of modified/added files (grouped by layer/module with line deltas or purpose).
- **Cross-Repository PR Stack & Merge Order** table showing every related PR across `SCRIPE-Backend`, `SCRIPE-Frontend`, `SCRIPE-Dev-Tools`, `SCRIPE-Coach-App`, `SCRIPE-Docs-Portal`, and root `SCRIPE`, with `Order`, `Repository`, `PR`, `Role`, and `Status`.

### 8. Change Type & Repo Architectural Checklist
Preserve and honestly check the target repo's `.github/PULL_REQUEST_TEMPLATE.md` boxes (`Change Type` + `Backend/Frontend/Enterprise Architectural Checklist`). Delete HTML placeholder comments (`<!-- ... -->`).

### 9. Local Verification Evidence at Exact Final HEAD SHA
State exact working directory, exact final HEAD SHA, exact commands executed **after the final edit**, exact exit codes, and exact pass/fail/skip counts:
- Formatting (`dotnet csharpier check` / `oxlint`)
- Architecture gate (`scripe arch-check --target ...`)
- Build (`dotnet build -c Release` / `tsc --noEmit` / `pnpm build`)
- Test assemblies/suites with exact counts (`Passed / Failed / Skipped`)
- Mandatory **Local Parity Coverage Disclosure** blockquote naming any checks NOT run locally (e.g., Docker LiveDb, Oracle migration drift, E2E) and why — **zero fabricated passes**.

### 10. Remote CI, GitHub Actions, Security & CodeRabbit Status
Report live remote status truthfully:
- GitHub Actions runs (`Build & Test`, `CodeQL`, `Detect Leaked Secrets`, `Validate PR Title`, `PostgreSQL DB-RLS`, `Vercel`).
- If hosted CI failed due to an external cause (e.g., org billing block or unmerged Order-0 lockfile PR), state the exact cause and evidence.
- **CodeRabbit Status:** Exact round, total inline comments by severity (`Critical / Major / Minor / Nit`), threads replied (`X/Y`), and whether any items remain open/pending triage.

### 11. Independent Peer Review Verdicts *(When Applicable)*
Table of independent reviewers (`Reviewer | HEAD SHA | Verdict | Scope Verified`), or `Pending independent/human review` if newly opened.

### 12. Rollback Plan & Human / Founder Review Checklist
- Exact reversible `git revert <first-sha>^..<head-sha>` command (or `git revert <single-sha>`).
- DB migration / backward-compatibility rollback note (`0 migrations` or `dotnet ef database update <prev>`).
- Actionable `[ ]` checklist for the founder/reviewer (e.g., pairing PRs in other repos, reviewing open CodeRabbit major comments, confirming merge order).

---

## Anti-Patterns Strictly Forbidden
1. Leaving template `<!-- ... -->` placeholders or `Closes #` blank.
2. Stating "all tests pass" without exact counts, scope, and HEAD SHA.
3. Claiming `CodeRabbit: 0 issues` when inline comments are still open/unreplied.
4. Omitting merge-order dependencies when sibling PRs touch shared files or cross-repo contracts.
5. Writing vague bullets like "Fixed bugs and improved performance" instead of a Before/After behavioral table.
