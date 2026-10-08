# `/handoff` Slash Command — SCRIPE Agent Handoff Generator

Generate a structured, standard handoff document to transfer operational context cleanly to the next agent, human engineer, or automated harness.

## Execution Steps

1. Inspect active git working tree:
   ```powershell
   git status
   git diff --stat
   ```

2. Review active sprint scope in `reports/CURRENT_SPRINT.md` and any task-specific SDD documents in `.superpowers/sdd/`.

3. Format the handoff report using the following standard template:

```markdown
# Agent Handoff Report: [Feature / Task Name]

- **Date:** [YYYY-MM-DD]
- **Active Agent Harness:** Claude Code
- **Status:** [COMPLETE / IN PROGRESS / BLOCKED]
- **Target Wave / Milestone:** [e.g., Wave 2A - Facility Operations]

---

## 1. Work Completed
- [Detailed bullet points of completed files, modules, handlers, or views]

## 2. Modified & Created Files
| File Path | Action | Description |
|---|:---:|---|
| `path/to/file` | Created / Modified | Brief description of changes |

## 3. Verification Commands & Results
- Build Status: [e.g., dotnet build / pnpm build PASS]
- Test Status: [e.g., X tests passed, 0 failed]
- Lint / Static Analysis: [e.g., Clean]

## 4. Architectural Invariants Enforced
- [e.g., Handlers return Result<T>; no exceptions thrown]
- [e.g., @core/ui/* used; no native form controls]
- [e.g., UTC DateTimes and TenantId filtering preserved]

## 5. Next Steps for Incoming Agent
1. [Immediate next task or dependency]
2. [Known edge cases or open questions]
3. [Next verification gate]
```

4. Output the completed report to the conversation or write to `reports/` / `.superpowers/sdd/` as requested.
