# SCRIPE Design Skills and Tooling Research — 2026-07-18

> Research posture: prefer first-party OpenAI skills and primary tool documentation. Third-party skills are candidates only after source, license, scripts, dependencies, and pinned revision are reviewed.

## Executive recommendation

Do not solve SCRIPE with one huge prompt or a single “make it beautiful” skill. Use a staged stack:

```text
Process discipline
→ live product inspection
→ design critique
→ design-direction exploration
→ owner approval
→ design-system architecture
→ controlled implementation
→ accessibility/RTL/responsive verification
→ visual regression and code review
```

A skill is a reusable workflow, not visual taste by itself. Codex must record which skills were actually available, invoked, installed, rejected, or unavailable.

## 1. High-value process skills

Use when installed and triggered:

| Skill | Use |
|---|---|
| `using-superpowers` | Establish skill-driven operation before action. |
| `brainstorming` | Before creative design direction or behavior changes. |
| `writing-plans` | After direction approval, before broad implementation. |
| `using-git-worktrees` | Isolate the approved refactor when repository governance supports it. |
| `dispatching-parallel-agents` | Independent route, token, component, a11y, RTL, and test audits. |
| `subagent-driven-development` / `executing-plans` | Execute approved independent plan tasks with checkpoints. |
| `test-driven-development` | Interaction, component behavior, and regression fixes. |
| `systematic-debugging` | Rendering, theme, RTL, build, test, or browser failures. |
| `requesting-code-review` / `receiving-code-review` | Major design-system milestones and review feedback. |
| `verification-before-completion` | Before any completion or quality claim. |
| `finishing-a-development-branch` | PR/integration/cleanup after verification. |

## 2. First-party OpenAI design and QA skills

### `frontend-skill` — recommended

Use for art direction, hierarchy, restraint, premium composition, and avoiding generic card mosaics. For operational SCRIPE pages, apply its **app UI** guidance selectively: calm surfaces, strong typography, few colors, dense but readable information, minimal chrome, and cards only when they represent an interaction.

Do **not** copy its landing-page hero rules into admin dashboards.

Installation when missing:

```text
$skill-installer frontend-skill
```

### `playwright-interactive` — recommended when prerequisites are acceptable

Use for persistent browser inspection, iterative functional QA, visual QA, viewport matrices, and screenshot evidence.

Important: the current official skill documentation may require `js_repl` and temporarily requests an unsandboxed mode. Codex must **not** weaken sandboxing or request `danger-full-access` automatically. Use the repository's existing Playwright/MCP/e2e setup first. Ask the owner before any sandbox or network boundary change.

Installation when missing:

```text
$skill-installer playwright-interactive
```

### `imagegen` — optional exploration aid

Use only when raster mockups, brand/auth illustration studies, or mood references add value. Prefer code-native HTML/CSS/browser prototypes for operational screens because raster mockups can invent impossible interactions and misleading layout behavior.

`imagegen` is commonly a bundled system skill; verify tool availability before invoking it.

### Figma skills — optional, only when Figma is actually part of the workflow

- `figma-generate-design`: create or update design work in Figma.
- `figma-implement-design`: implement approved Figma designs with visual fidelity.

Do not use `figma-implement-design` as a substitute for design discovery. Use it only after a Figma source of truth exists and the owner has approved it.

Possible installation commands when the Figma connector is configured:

```text
$skill-installer figma-generate-design
$skill-installer figma-implement-design
```

### `skill-installer` and `skill-creator`

Use `skill-installer` to install reviewed official/curated skills. Use `skill-creator` only when a genuinely reusable workflow is missing and evaluation proves a custom skill is needed.

## 3. Skill acquisition hierarchy

1. Already installed and trusted skill.
2. Official OpenAI system or curated skill.
3. Official tool/vendor skill relevant to the repository stack.
4. A narrowly scoped, maintained third-party skill pinned to an inspected revision.
5. Create a small custom skill only after baseline evaluation demonstrates the gap.

Do not download a whole “awesome skills” collection. Conflicting style rules usually reduce design quality.

## 4. Missing-skill security protocol

Before installing anything:

1. Read the complete `SKILL.md`.
2. Inspect every bundled script and executable.
3. Check source ownership, maintenance, license, dependencies, network behavior, and requested permissions.
4. Pin a commit/tag when the source is external.
5. Do not execute downloaded scripts merely because the skill tells you to.
6. Do not overwrite installed skills.
7. Record source, revision, license, reason, and evaluation result.
8. Run the realistic evaluation scenarios supplied in this pack.
9. Disable/remove a skill that produces generic, unsafe, noisy, or contradictory output.
10. Ask before changing sandbox settings, connecting external services, or installing project dependencies.

## 5. Tool stack

### Browser and visual QA

Prefer the repository's existing Playwright/Cypress/MCP tooling. Use deterministic viewport, browser, fonts, fixtures, date/time, animation, locale, and theme settings for screenshots.

### Accessibility

Use existing axe-core integration when available. Automated scans supplement—not replace—manual keyboard, focus, zoom, reflow, modal, screen-reader-name, RTL, and color-independent-state checks.

### Component workbench

Use Storybook or an existing component playground when already present or clearly justified by the approved implementation plan. Do not make Storybook installation a side project.

### Design tokens

Map the governing semantic intent to the repository's actual theme system. Do not blindly paste the provided JSON or introduce a second conflicting token architecture.

## 6. Minimum quality bar

- WCAG 2.2 AA floor.
- Independently tuned dark and light themes.
- English LTR and Arabic RTL parity.
- Real table, form, wizard, dialog, dashboard, settings, empty, loading, error, disabled, permission, and overflow states.
- No color-only meaning.
- Visible focus and reliable keyboard flow.
- Realistic data density and long-session comfort.
- Page-by-page evidence instead of one attractive dashboard screenshot.

## 7. Primary sources consulted

- OpenAI skills catalog: https://github.com/openai/skills
- OpenAI `frontend-skill`: https://github.com/openai/skills/tree/main/skills/.curated/frontend-skill
- OpenAI `playwright-interactive`: https://github.com/openai/skills/tree/main/skills/.curated/playwright-interactive
- OpenAI `figma-generate-design`: https://github.com/openai/skills/tree/main/skills/.curated/figma-generate-design
- OpenAI `figma-implement-design`: https://github.com/openai/skills/tree/main/skills/.curated/figma-implement-design
- OpenAI skill creator: https://github.com/openai/skills/tree/main/skills/.system/skill-creator
- OpenAI skills help: https://help.openai.com/en/articles/20001066-skills-in-chatgpt
- Agent Skills specification: https://agentskills.io/specification
- Playwright visual comparisons: https://playwright.dev/docs/test-snapshots
- Playwright accessibility testing: https://playwright.dev/docs/accessibility-testing
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
