# Copy to Antigravity — Frontend Figma Gate 0 (READ-ONLY FIRST)

You own SCRIPE CRM Frontend UX within the EXISTING SCRIPE-Frontend application; do **not** greenfield another React/Next.js app. Read R3 `00_START_HERE/START_HERE_AR.md`, governance, P0 scope, C1 contract template, Jira issues/sprint proposals, Design Handoff, acceptance tests, original CRM chat handoff, brand logo and exact SCRIPE tokens. Read CURRENT local `AGENTS.md` + architecture and inspect branch/HEAD/worktrees/submodule pointers, module services/DI/routes, current shared components, permissions, translations/RTL/theme/design system/tests. READ ONLY at Gate 0; no code, commits, PR or production changes yet.

Figma: open **actual file via Figma MCP** `https://www.figma.com/design/Rs52a0iYvSDRIXwFFxb8ug`; inspect all desktop, mobile RTL/EN, library components/variants, dialogs, data states, and nodes: Overview 5:2; Lead 6:2/6:302; Account 6:490/6:767; Contacts 7:2; Board 8:2; Deal 9:2; Pipeline 10:2; Activities 11:2; Reports 12:2; Settings 13:2; dialogs 17:2; launcher 62:559; drag 76:559 / success 76:878 / guard 76:1196; RTL 65:757; QA 67:559. Verify IDs live, not assume.

Compare **screen by screen and interaction by interaction** to product-approved P0 and current frontend design system. Figma contains visionary/unapproved multiple pipelines and Closed Won column; don't ship those as P0 without founder option #3 signoff. Pointer/touch/keyboard Kanban uses server-authoritative transition/error graph and true drag/drop feedback, not dead-end linked mockups. Preserve brand from `logo.jpg` and actual design tokens; no arbitrary colors or new UI framework without approval.

JIRA: if correct `https://scripe.atlassian.net` is unavailable, do not write to another workspace. Last Oct-9 snapshot `SCRIPE-723`…`747` is unverified now. Plan shared UI foundation SCRIPE-744 and per-slice actual FE acceptance (733/734/735/736/737/738/739/740/745/746).

GATE D1 deliverables:
1. `CRM_FRONTEND_AS_BUILT_<date>.md` with exact local components/services/endpoints/security access patterns and path/HEAD evidence.
2. `CRM_FIGMA_SCREEN_ACTION_API_MATRIX.md` with route/node, action, permission, BE DTO contract (TBD only if unverified), navigation/deep-link, responsive EN/AR RTL, keyboard/ARIA, loading/empty/403/409/422/5xx and UI QA spec.
3. `CRM_DESIGN_DIFF_P0_VS_FIGMA.md` classify each visible advanced UX as APPROVED / PROPOSED / VISUAL_ONLY / NEEDS_OWNER_DECISION.
4. `CRM_UI_IMPLEMENTATION_PLAN.md` reuse/design system, component boundaries, accessibility strategy and test plan; cross-agent questions.

STOP at Gate 0. Wait for explicit shared C1 contract review before building against guessed APIs; no promises of “all done”.
