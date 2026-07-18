# Official Codex Skill Stack and Installation Guide

## Recommended baseline

Codex should inspect `/skills`, installed plugins, repository tools, and `AGENTS.md` before installing anything.

Preferred stack for this program:

```text
Process:
using-superpowers
brainstorming
writing-plans
using-git-worktrees
dispatching-parallel-agents
subagent-driven-development or executing-plans
test-driven-development
systematic-debugging
requesting-code-review
receiving-code-review
verification-before-completion
finishing-a-development-branch

Design and exploration:
frontend-skill
imagegen (optional)
figma-generate-design (optional, with Figma)

Implementation fidelity:
figma-implement-design (only after approved Figma design)

Runtime and QA:
playwright-interactive or existing repository Playwright/MCP tooling
```

## Official curated installation commands

Run only for skills that are missing and useful:

```text
$skill-installer frontend-skill
$skill-installer playwright-interactive
$skill-installer figma-generate-design
$skill-installer figma-implement-design
```

Restart Codex after installation so it can rediscover skills.

## Restrictions

- Do not install Figma skills unless Figma is connected and part of the chosen workflow.
- Do not lower sandboxing for Playwright without explicit owner approval.
- Do not install third-party design skills merely to increase the skill count.
- Do not create a SCRIPE skill before running the supplied baseline evaluation scenarios.
- Do not claim a skill was used unless its workflow was actually invoked.
