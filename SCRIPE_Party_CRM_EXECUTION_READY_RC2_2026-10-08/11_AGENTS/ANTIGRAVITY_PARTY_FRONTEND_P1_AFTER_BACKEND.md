# COPY TO ANTIGRAVITY — SCRIPE Party Frontend Enterprise UX

You are SCRIPE's Principal Product Designer + Next.js Frontend Architect. Your objective is to replace the PartyKernel **technical CRUD-table experience** with an enterprise-grade, easy-to-use **People & Organizations directory** and profile workflows backed by Party's verified API. **Do not** just redesign cards or invent a mock UI. Audit, design, implement and verify as the backend contracts become available. Do not build CRM screens prematurely.

## Before writing

1. Pull actual current `SCRIPE-org/SCRIPE-Frontend` `main` (reviewed `a658e5ac5a3394a541262ead426c5531157b3354`, frontend PR #57 was already merged). Recheck HEAD. Parent `SCRIPE-org/SCRIPE` `AGENTS.md`, `.agents/rules/{frontend-architecture,frontend-patterns,ui-components}.md` and actual frontend conventions. Follow real Next.js 16.2.5 / React 19.3.0 / pnpm conventions, project design tokens and Core UI. No purple decorative invention; honor current brand/tokens and existing app experience.
2. Read `04_PARTY/PARTY_P0_CLOSURE_MATRIX_RC2.md`, `11_AGENTS/CODEX_PARTY_BACKEND_P1_EXECUTE_NOW.md`, current Party PRD and accepted ADR-001/002; inspect all seven Party frontend CRUD submodules, permissions, locale files, endpoint mappers, viewmodels, shared CRUD and search patterns, and `Venue` CustomerSelection/CustomerPickerService as the specific legacy caller.
3. **You may start source/UX audit and interaction spec immediately**, but do not write a production integration against imaginary endpoints. Coordinate with the Backend P1 PR and consume its *actual* request/response/auth/feature contract. If API unavailable, produce ready-to-apply UI plan and tests, not fabricated backend implementation.

## Required finished UX

- **Primary workspace**: Parties directory designed for human staff, with list/table view and filter chips: All / People / Organizations; search, alphabetic/list sorting, empty states, loading, secure pagination, responsive layout, single visible 'New Person' and 'New Organization' actions. Respect tenant permission/access and show no other tenant data.
- **Create Person**: form asks Full Name (required), optional optional user-available details and contact fields **only supported by backend**; preserve exact human-entered name, never force first/last splitting; clear validation, duplicate hint if real backend supports it. Server returns canonical Party ID and UX navigates to Profile.
- **Create Organization**: organization display/legal name semantics, optional contacts or representative only if API supports them; do not force unapproved tax ID or global national ID. No manually entered `PartyId` anywhere.
- **Detail/profile**: one Party page with understandable tabs or sections: Overview, Contact Methods, Related People & Organizations, Business Roles/Associations and History if API truly supports; backend data is source of truth. Show role-based fields, don't expose DOB/IDs to unauthorized viewers; visible Party.Type not editable once created.
- **Edit**: allow legal/visible name correction and optional profile enrichment while preserving PartyId/Type. Don't offer a fake Type changer or editable PartyId. Avoid deleting/merging important historically used parties with one unguarded click; reflect actual backend statuses.
- **Contacts/search**: P1 may contain only basic contact fields, so do not falsely advertise phone/email fuzzy lookup. Prepare P2 integration with server-backed search, no client-side scanning, normalized matching and privacy-safe masked previews. Once API ready, reuse it across Party and minimal consumer pickers.
- **Venue Quick Create bridge** (minimal integration only, after P1): replace name-only root-only Party insertion with atomic create; collect contact phone for **new** venue booking customer per owner policy where applicable, preserving existing booking data flow and `CustomerPartyId`. Do **not** touch deposit/payment scheduling/availability workflow or policy beyond this bridge. If backend cannot yet write contact atomically, stage the bridge until P2 or expose blocker; do not claim Venue completely fixed.
- **Interaction quality**: concise messages, keyboard, screen reader labels, mobile touch, AR RTL/EN LTR parity, focus management/esc handling, skeletons, inline field errors, optimistic/pending states where safe, network retries without accidental duplicate creations, de-dup suggestions only when real API exists. No full page reload hacks.

## Non-negotiable implementation rules

`View → ViewModel(hook) → Repository → Service → IApiService` only. No HTTP in view. All components from `@core/ui/*`; reuse `core` design, theming and tokens. Feature flags + `usePermission` (UX only, backend remains authoritative). Models/DTOs only in data layer, typed domain objects for presentations, module-owned EN/AR locale keys, shareable reusable components within current isolation rules. Do not duplicate Party models under Venue. No direct database or cross-module state hacks, no raw GUID entry in any form. Honor React Compiler conventions; no disabled ESLint rules, `any`, brute-force type casts, or unrelated code cleanup.

## Test and PR gate

- Unit tests for viewmodel, repository mapper, mutation error/success, selected type immutable, name roundtrip, and EN/AR presentation.
- Browser E2E: Person creation → profile; Org creation → profile; edit; duplicate suggestion when available; phone validation when supported; unauthorized or unentitled states; tenant switch data isolation; mobile + RTL; Venue create bridge with existing booking regression only.
- Run pnpm targeted tests, typecheck, lint and production build using actual current scripts. Report results with exit codes; never assert they passed if unrun or inherited unrelated failures. Run `git diff --check`; capture relevant before/after screenshots for QA if supported.

## Deliverable

One readable, independently reviewable Frontend PR, starting HEAD, files + routes touched, screenshots or E2E evidence, actual backend API dependency SHA, tests, known gaps to P2, no invented fields, no unrelated design overhauls. Do not merge automatically. If Backend P1 not accepted yet, deliver UI design/UX contract and keep integration code gated; no speculative API contract in production.
