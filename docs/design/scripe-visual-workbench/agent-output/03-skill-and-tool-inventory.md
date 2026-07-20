# SCRIPE Design Program — Skill and Tool Inventory

> Snapshot: 2026-07-18  
> Rule: a skill is marked “used” only when its `SKILL.md` was read and its workflow was invoked in this program.

> **Execution update (2026-07-20):** isolation is now selected at `codex/ui-ux-bounded-hybrid`; the plan is executing with test-first regression work, accessibility audit criteria, verification-before-completion, and bounded design subagents. The pre-approval/deferred rows below are retained as historical snapshots, not current blockers.

> The accessibility skill directly shaped the single-main/skip-link, logical overlay, 320px reflow, keyboard semantics, 44px Workbench controls, and honest-evidence decisions. It does not justify a blanket WCAG claim.

## Skills used in the pre-approval phase

| Exact skill | Source / installed location | Trigger and use in this program | Status | Repository conflict handling |
|---|---|---|---|---|
| `using-superpowers` | community; `.agents/skills/using-superpowers` | Select and load relevant process skills before substantive discovery | Used | Repository governance and the user's staged approval gate remain higher authority |
| `brainstorming` | community; `.agents/skills/brainstorming` | Structure three genuinely different directions and document assumptions/trade-offs before implementation | Active for discovery/direction work | Its generic implementation stop aligns with SCRIPE's stronger owner-approval gate; the user's supplied brief is treated as the confirmed problem frame |
| `dispatching-parallel-agents` | community; `.agents/skills/dispatching-parallel-agents` | Independent read-only route/state, token/component, and accessibility/RTL/tooling audits | Used | Agents have no edit ownership; central review and verification are mandatory |
| `frontend-design` | community; `.agents/skills/frontend-design` | High-fidelity, code-native design-direction prototypes and explicit design theses | Active with limits | Marketing/display-font/asymmetry guidance is narrowed by SCRIPE's operational product register, density, Arabic, and accessibility constraints |
| `impeccable` | community; `.agents/skills/impeccable` | Product-UI critique, hierarchy, density, token discipline, anti-pattern detection, and responsive/a11y reasoning | Used | Its local `PRODUCT.md` context is stale (Football-Academy-first and glassmorphic); current SCRIPE governance/workbench supersedes those clauses |
| `accessibility-compliance-accessibility-audit` | community; `.agents/skills/accessibility-compliance-accessibility-audit` | WCAG 2.2 AA baseline, automated-plus-manual audit method, severity/user-impact reporting | Active | Automated scans will not be treated as proof of keyboard, screen-reader, zoom/reflow, or RTL quality |

## Installed process skills deferred until their real trigger

| Exact skill | Installed | Intended trigger | Pre-approval decision |
|---|---:|---|---|
| `writing-plans` | Yes | Final implementation plan after owner approval | Deferred by explicit hard gate |
| `using-git-worktrees` | Yes | Isolated approved refactor when branch/worktree governance supports it | Deferred; discovery artifacts are isolated and the current tree is dirty |
| `subagent-driven-development` | Yes | Execute an approved implementation plan | Deferred |
| `executing-plans` | Yes | Execute an approved implementation plan | Deferred |
| `test-driven-development` | Yes | Behavior-affecting component/interaction or regression changes | Deferred; no production behavior is changing |
| `systematic-debugging` | Yes | Unexpected runtime, theme, RTL, build, test, or rendering failure | Used: traced the blank runtime to a stale `next start` process/build-chunk mismatch while preserving the owner process |
| `requesting-code-review` | Yes | Approved design language and major implementation milestones | Deferred |
| `receiving-code-review` | Yes | Process review feedback at implementation milestones | Deferred |
| `verification-before-completion` | Yes | Before final discovery/direction completeness claims and every later implementation milestone | Used: the requirement audit caught and closed the edition-control and exact-matrix gaps before handoff |
| `finishing-a-development-branch` | Yes | Integration/PR/cleanup after verified approved implementation | Deferred |

## First-party and preferred design/QA capability check

| Capability | Availability | Decision |
|---|---|---|
| `frontend-skill` | Exact official skill not found in installed skill roots | Use installed `frontend-design` plus `impeccable`, constrained by the product workbench; no installation needed before evidence proves a gap |
| `playwright-interactive` | Not found | Use repository Playwright 1.58.2 and existing E2E setup; do not weaken sandboxing |
| `imagegen` | Installed first-party system skill | Optional only; not used because code-native operational prototypes are more truthful |
| `figma-generate-design` | Not found; Figma not connected | Do not install or use |
| `figma-implement-design` | Not found; no approved Figma source of truth | Do not install or use |
| `skill-installer` | Installed first-party system skill | Not invoked; the current installed stack is sufficient for discovery |
| `skill-creator` | Installed first-party system skill | Not invoked; no evidence yet justifies a SCRIPE-specific reusable skill |

## Post-approval skill disposition (2026-07-19)

| Exact skill | Post-approval use | Status / constraint |
|---|---|---|
| writing-plans | Produced the executable TDD plan under docs/plans with exact files, RED/GREEN steps, commands, checkpoints, and final gates | Used |
| using-git-worktrees | Checked existing directories, ignore policy, and repository preferences before implementation | Used; no convention exists, so owner location choice remains required |
| executing-plans | Loaded to govern batched execution and review checkpoints | Ready; not invoked against production source until isolation is selected |
| test-driven-development | Defines characterization, RED, GREEN, and refactor order for every behavior-affecting component change | Active contract; no production code has been written |
| tailwind-design-system | Defined semantic token hierarchy, CSS-variable compatibility, component variants, density, theme, and responsive rules | Used; existing Tailwind 3 architecture retained |
| radix-ui-design-system | Constrained Dialog, Drawer, Select, Tabs, menu, focus, portal, and keyboard behavior | Used; accessibility behavior may not be overridden |
| nextjs-best-practices | Preserved App Router and server/client boundaries and avoided style-driven client expansion | Used |
| redesign-existing-projects | Reinforced targeted migration of the current stack instead of a rewrite | Used |
| ui-ux-pro-max | Design-system workflow loaded; its local search command was attempted | Search execution rejected by the safety reviewer as possible external metadata disclosure; no workaround or external disclosure performed |
| impeccable | Loaded project context and product register; applied product hierarchy, restraint, density, state, and anti-pattern rules | Used; stale Football-only/glass clauses remain superseded |
| accessibility-compliance-accessibility-audit | Supplied WCAG 2.2 AA automated/manual audit and remediation matrix | Used |
| i18n-localization | Defined EN/AR key parity, Intl formatting, logical CSS, and mixed-direction rules | Used |
| ui-visual-validator | Enforced rendered evidence, failure-seeking review, responsive/theme/state matrices, and no code-only success claims | Used; detailed playbook file was not installed |
| verification-before-completion | Required fresh post-approval, discovery, and workflow-contract verifier runs before status claims | Used |

The selected set is deliberately broad across the relevant UI lifecycle but not indiscriminate. Marketing, ad, game, mobile-native, CRM automation, novelty 3D, and unrelated integration skills were not loaded because they do not improve this authenticated Next.js enterprise product migration.

## Repository tools discovered

| Tool / system | Verified evidence | Program use |
|---|---|---|
| Next.js App Router | `next` 16.2.5, `src/app`, `next.config.ts` | Real route discovery and runtime capture |
| React | 19.2.4 | Prototype/implementation compatibility assessment |
| Tailwind CSS | 3.4.17, `tailwind.config.js` | Existing semantic variable mappings and utility audit |
| Radix UI | Installed primitives for dialogs, tabs, selects, switches, popovers, menus, etc. | Interaction/accessibility baseline and shared component audit |
| `next-themes` | 0.4.6, `src/core/providers/theme-provider.tsx` | Theme persistence and light/dark matrix |
| Storybook | 10.3.3 with a11y/docs/vitest/chromatic packages | Existing component-workbench evaluation; no new dependency needed |
| Vitest | 4.1.2 | Existing component/unit verification |
| Playwright | 1.58.2, `playwright.config.ts`, `e2e/` | Runtime capture and interaction verification |
| Chart.js / Recharts | Both installed | Data-visualization theme and accessibility audit |
| i18next / react-i18next | Installed | EN/AR locale and direction audit |
| Lucide React | Installed | Icon-system consistency and mirroring review |
| Droprompt brief | Repository-required helper | Advisory scope/risk brief; no source or secrets sent |

## Skill evaluation posture

- `frontend-design` passes the requirement to name a direction, define a memorable differentiation anchor, produce working code, and score feasibility; its marketing-oriented typography and grid-breaking rules are not applied mechanically to dense operator pages.
- `impeccable` contributes strong product-UI rules: restrained accent, semantic states, density, no nested card mosaics, no decorative motion, and familiar affordances. Its stale project context is explicitly rejected where it conflicts with current governance.
- The accessibility skill supplies the automated/manual testing matrix but does not replace human keyboard, zoom/reflow, mixed-direction, and dialog review.
- No skill, plugin, dependency, or sandbox change has been installed or requested during discovery.
