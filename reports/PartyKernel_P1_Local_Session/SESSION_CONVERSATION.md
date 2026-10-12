# PartyKernel P1 session conversation record

This is a user-facing record of the visible conversation relevant to this work. It captures the user's task direction, later execution-environment corrections, and the final implementation status. It is not a byte-for-byte export of the chat: hidden reasoning and raw tool payloads are not included.

## 1. Initial implementation request

The user requested a production-grade PartyKernel P1 refactor: atomic Person and Organization creation; immutable Party type and subtype Party IDs; Unicode-safe entered names; tenant-owned records; compatible API paths; multi-provider database support; tests, migrations, security, and a frontend handoff. CRM work and unrelated monorepo changes were explicitly out of scope. The initial delivery request mentioned a feature branch and PR.

## 2. Local-only correction

The user corrected the execution location to the existing local SCRIPE workspace. The user prohibited cloud or GitHub execution, remote Git operations, commits, pushes, PRs, resetting/cleaning/stashing, branch switching, and frontend changes. Existing modifications were to be preserved, and all work was to remain local and uncommitted.

## 3. Resume direction and refined mission

The user asked to resume work from the local PartyKernel branch and specified `D:\\01_PROJECTS\\SCRIPE\\SCRIPE-Backend` as the required workspace. The refined mission focused on closing Person identity parity, preserving the Organization implementation, verifying immutability, idempotency, profile/lookup permissions and tenant isolation, checking legacy callers, running affected tests, and preparing an Antigravity frontend handoff. The user required any unresolved schema decision to be isolated and asked that safe implementation continue without broad clarification.

## 4. Development-phase authorization

The user clarified the project is still in development and authorized using SCRIPE commands and local disposable database migrations, fixtures, and real API integration tests to make the implementation as strong as possible.

## 5. Work performed and evidence

- Continued only in the existing local backend worktree and preserved its existing branch, commits, and dirty files.
- Verified atomic typed create paths, profile and lookup contract, immutability checks, idempotency, tenant security, FLS masking, quota behavior, migration status, and legacy compatibility through tests and a real authenticated API run against the dedicated local PostgreSQL database `SCRIPE_PARTY_E2E_20261011_RUN2`.
- PartyKernel application tests passed 335/335. PartyKernel API integration tests passed 17/17. The real API run passed 19 consolidated assertions, plus type mutation and subtype reassignment rejection checks. PostgreSQL runtime migration and the PostgreSQL model snapshot check passed.
- The full solution build could not complete because 22 unrelated test projects lacked restore assets; full restore failed during MSBuild restore-graph traversal. SQL Server and Oracle runtime migrations, browser journeys, and real ContactPoint/relationship journeys remain NOT_RUN.
- The generic legacy Party create route still creates a root-only record. Therefore the system-wide root-plus-matching-profile invariant remains open until consumers are migrated and the route is retired or hardened.
- No CRM work, frontend source changes, destructive data repair, remote Git operation, commit, push, or PR was performed.

## 6. Conversation closeout

The assistant returned the local branch/HEAD and worktree state, contract and permission rules, test/provider limits, known legacy blocker, and Antigravity next steps. The user then asked for all session-created Markdown and the conversation record to be collected under `D:\\01_PROJECTS\\SCRIPE\\reports` in a folder. This archive fulfills that request by moving the ten newly authored backend Markdown documents here and adding this conversation record.
