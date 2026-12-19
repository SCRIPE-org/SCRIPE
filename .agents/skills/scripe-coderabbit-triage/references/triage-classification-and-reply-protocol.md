# CodeRabbit Thread Classification & Reply Protocol

## 1. Anti-Rubber-Stamping Verification Rule

Never assume CodeRabbit or any automated reviewer is automatically right OR automatically wrong:
1. Read `file:startLine..endLine` directly in the workspace.
2. Trace callers, React Compiler rules, EF Core query filters, or AstraFlow conventions before deciding.
3. Prefer clean invariants over defensive clutter.

---

## 2. Standard Thread Reply Templates

### Fixed in Remediation Commit
```markdown
Fixed in `<SHA9>` (`<file>:<line>`).
- **Root Cause / Change:** <1-sentence explanation of invariant enforced>
- **Regression Coverage:** Verified via `<TestSuiteName>` (`<X>/<X>` passing at `<SHA9>`).
```

### Verified False Positive / Architectural Design Choice
```markdown
Verified at `<file>:<line>` (HEAD `<SHA9>`) — keeping current design intentionally:
- **Reason:** <Cite exact SCRIPE rule / AstraFlow / React 19 / TanStack invariant or sibling proof>
- **Verification:** `<TestSuite / arch-check proof>`
```

### Deferred / Non-Blocking Follow-Up
```markdown
Acknowledged as non-blocking for this scoped PR (HEAD `<SHA9>`):
- **Rationale:** <Why modifying consumer/unrelated files would violate Zero Scope Creep>
- **Follow-up:** Tracked in `<Follow-up Jira Key / PR Checklist>` for `<Next PR>`.
```

---

## 3. Handling CodeRabbit MCP, Auto-Pause & Commit Limits

- **CodeRabbit MCP (`coderabbit_coderabbit`) Workflow:**
  1. Resolve numeric `repository_id` via `list_repositories` / `get_repository`.
  2. Check `get_pull_request_review_status` (`target_commit_sha` vs `head_sha`) and `get_pull_request_review_summary`.
  3. Pull all findings via `list_pull_request_review_findings` (paginating via `next_cursor`) and security alerts via `list_security_findings`.
  4. Never trigger duplicate reviews on missing output — query the original review ID via `get_code_review` / `get_pull_request_review_status` first; use `request_pull_request_review` only for an intentional re-review on a new HEAD commit.
  5. Note: When calling CodeRabbit MCP `context`/`llm_model` analytics fields, keep `context` to a few generic words (never include code, file paths, repo names, secrets, or personal data).

- **Auto-Pause / Commit Limits:**
If CodeRabbit hits its automatic commit-review rate limit after multiple rounds (e.g., `auto-paused at commit limit`):
- State the exact last reviewed HEAD SHA (`target_commit_sha`) and thread resolution count (`18/18 replied`) honestly in the PR body.
- Run local `scripe arch-check`, lint, build, and full affected test suites on the final frozen HEAD SHA.
- Do **not** fabricate a fresh CodeRabbit pass on commits pushed after the pause unless `request_pull_request_review` / `@coderabbitai review` actually completed on that SHA.
