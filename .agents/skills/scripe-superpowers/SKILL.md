---
name: scripe-superpowers
description: SCRIPE-native skill activation discipline adapted from using-superpowers. Enforces the 1 percent threshold rule to check and invoke applicable SCRIPE skills before acting, defines strict execution priority ordering, and eliminates agent rationalization.
metadata:
  version: "1.0.0"
  domain: "Core Orchestration & Discovery"
  author: "SCRIPE Engineering"
---

# SCRIPE Superpowers Activation & Anti-Rationalization Engine (`scripe-superpowers`)

> **IF THERE IS EVEN A 1% CHANCE A SCRIPE SKILL APPLIES, INVOKE IT BEFORE TOUCHING CODE, GIT, OR JIRA.**  
> Adapts `/using-superpowers` discipline natively for SCRIPE's 27-skill ecosystem, `scripe <cmd>` CLI-first law, and hard governance rules.

---

## 1. The 1% Threshold Rule

Before writing code, debugging, branching, committing, opening a PR, updating Jira/Linear, or declaring UAT complete:
1. Run `scripe skill find "<task>"` if uncertain which skills apply.
2. Read every matching `SKILL.md` in `.agents/skills/scripe-*/`.
3. Follow **Rigid** skills strictly (never dilute checklists, micro-slicing, or transition hard-stops). Adapt **Flexible** skills intelligently to context.

---

## 2. Strict Execution Priority Chain

When multiple skills apply, execute in this exact order:

```text
1. Process & Discovery
   scripe-superpowers → scripe-hub / scripe-find-skills → scripe-root-cause (if bug/failure)

2. Tracker & Branch Isolation (BEFORE edits)
   scripe-issue-sync (discover board + move to In Progress) → scripe-git-pr (create domain branch)

3. Domain Implementation + Commit-As-You-Go
   scripe-scaffolding / scripe-backend / scripe-frontend / scripe-database / scripe-mobile-flutter / scripe-egm-contracts
   ↳ Commit every small compiling slice immediately via scripe-git-pr!

4. Verification, Triage, UAT & PR Closure
   scripe-quality → scripe-verification-loop → scripe-uat-evidence (if UI/vertical slice)
   → scripe-git-pr (12-part PR) → scripe-coderabbit-triage → scripe-issue-sync (Code Review HARD STOP)
```

Full decision tree: [references/skill-invocation-priority-graph.md](references/skill-invocation-priority-graph.md).

---

## 3. SCRIPE Anti-Rationalization Red Flags

| Rationalization Excuse | Reality & Mandatory Corrective Action |
|---|---|
| "It's a 2-line fix, no branch needed." | Protected branches reject shortcuts. Branch via `scripe-git-pr` first. |
| "I'll commit everything cleanly at the end." | Retroactive slicing mixes concerns. Commit each compiling slice immediately. |
| "PR template is overkill for this small PR." | Even 1-line fixes (`BE #234`) use the 12-part blueprint so humans understand in one read. |
| "Code compiles, so I can mark Jira Done." | Open PRs MUST stop at `Code Review` / `In Review` via `scripe-issue-sync`. Only humans mark `Done`. |
| "CodeRabbit is just a bot; skip replying." | Invoke `scripe-coderabbit-triage`: verify in code, fix or prove false positive, reply to 100% of threads. |
| "Backend & frontend builds passed, UAT is ready." | Builds never replace live seeding, Playwright browser captures, or `scripe-uat-evidence`. |
| "Let me inspect code first before checking skills." | Skills tell you *how* to inspect, trace, and sweep siblings. Read the skill first. |

Full 15-row matrix: [references/anti-rationalization-matrix.md](references/anti-rationalization-matrix.md).
