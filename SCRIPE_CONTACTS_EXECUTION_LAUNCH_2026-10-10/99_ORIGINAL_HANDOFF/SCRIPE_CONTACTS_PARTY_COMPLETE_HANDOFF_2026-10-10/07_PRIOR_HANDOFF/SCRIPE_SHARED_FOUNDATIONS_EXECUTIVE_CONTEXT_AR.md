# السياق الأساسي — NEW SCRIPE Shared Foundations Chat

## مطلوب إيه بالضبط؟
المؤسس بيطور **SCRIPE** كـenterprise-grade, multi-tenant, multi-module platform، Sports Operations OS كاتجاه سوقي أساسي، مع Business Foundations قابلة لإعادة الاستخدام عبر verticals. هدفه بناء architecture حقيقية قوية وسريعة، مش مجرد شعارات enterprise أو generic CRUD أو overengineering. عنده مسار PartyKernel شغال بالفعل **في شات آخر** بـCodex وAntigravity. اكتشفنا في Party إن Idempotency مطبقة للشخص وليس المؤسسة، والبحث المتقدم/Arabic-English/Fuzzy ناقص؛ فسأل: "أليس المفروض ده يكون reusable على مستوى SCRIPE كلها؟" واتفقنا **نعم كـfoundation، ولكن logic/domain ownership يظل داخل كل Module**. نبدأ شات متوازي لبحث كل المشروع ثم ننفذ بشكل معزول ومعتمد من المؤسس؛ لا نوقف Party.

## نطاق المحادثة الجديدة (الأولوية)
1. **Platform-Wide Idempotency:** audit كامل للحالي ثم shared opt-in contract, durable receipts/concurrency/transaction semantics, retries/lost response, operation scope, provider abstraction, per-module adoption.
2. **Platform-Wide Search:** reusable query contracts, Arabic/English normalization, exact/prefix/typo-tolerant matching where appropriate, pagination, ranking, indexing, permissions, tenant isolation, provider-neutral baseline. Particular Party cases use shared primitives without owning platform engine.
3. **Safe Entity Lookup/Selection:** inventory already-existing lookup registry/provider and any extension points; never bypass module APIs or sensitive-field restrictions.
4. **Related capabilities inspection only:** existing permissions/PBAC, FLS, features/entitlements, quota, standardized errors, audit/outbox, validation, caching, observability, phone/email normalization. Don't reopen them unless verified defects are relevant.
5. **Architecture and adoption:** explicit Core vs Module vs Optional Infrastructure responsibility table, ADRs/tradeoffs, phased non-breaking adoption, performance/security/provider tests, branch/worktree integration.

## Scope boundaries
- New chat **does not execute Party business fixes, frontend design, Venue, CRM, HRMS, Booking**. It can inspect their code READ ONLY as discovery evidence and propose later module adoption.
- Party keeps its currently deployed/source logic, including tenant-owned canonical identity, FullName decision, atomic Person/Org creation. No change to user identity relationships.
- Do **not** demand Elasticsearch/OpenSearch, Trigram, microservices, event sourcing, universal one-size-fits-all fuzzy matching, a search index of all PII, or middleware wrapping every POST before evidence and tradeoff analysis.
- The new track's initial Codex execution is **READ ONLY**. User's subsequent authorization is needed for implementation/branch creation/schema migrations and applying migrations.

## Known tech constraints (verify live source)
- Local Windows root `D:\\01_PROJECTS\\SCRIPE`; backend `SCRIPE-Backend`, frontend `SCRIPE-Frontend` (multiple Git worktrees/repos/subprojects/gitlinks may be involved; inspect).
- Backend actual project reports .NET 10, modular monolith, CQRS/AstraFlow, per-module bounded-context data ownership, multi-provider PostgreSQL/SQL Server/Oracle. Frontend modular Next.js, TypeScript/React, `View → ViewModel → Repository → Service → IApiService → HTTP`, shared `@core/ui`, EN/AR RTL. Versions in old plans can be stale.
- Multi-tenancy/tenant boundaries, PBAC/FLS, Feature + Quota + Menu providers and seeders already exist. Do not introduce replacements by assumption.
- Root AGENTS.md/CODEX.md/.agents and live module rules **govern execution**; archived docs are context, not code truth. No cross-module EF DbContext/repository access or fake transactional guarantees.

## Current user working mode
Egyptian Arabic preferred, practical and relatively **concise in chat**, very detailed in artifacts/agent prompts. Wants fastest path to actual tested enterprise implementation, productive disagreement when necessary, no endless audits. Distinguish **founder APPROVED**, **agent-reported**, **suggested**, **unknown/NOT RUN**. Don't claim 100% visual/API/provider readiness based solely on report.

## Local Git safety / parallel conflicts
- As of Oct 9 Codex report, backend branch `codex/partykernel-p1-atomic-identity-2026-10-08` at SHA `50a906470819aab9d034be80e799694c971dc83a`, **116 uncommitted/unstaged entries**, including Party P1 and unrelated Identity/Integrations. Backend tracked diff 50 files +1,219/-149. Preserved, no remote ops.
- Frontend local branch `feat/party-enterprise-directory`, HEAD earlier quoted `7b27d47b22d9047339c3e530d6d5dc89f1502031` with uncommitted Party UI changes (actual Git state must be rechecked). 22 Vitest/10 Chromium browser UI tests reported; browser API mocking vs real Backend integration not independently certified.
- A second agent **must not modify same dirty checkout**. Start inspection in existing checkout READ-ONLY. When founder approves implementation, create an **isolated Git worktree from a founder-approved ref/base** without stash/commit/reset of dirty Party. Do not assume new worktree includes uncommitted Party code. Agree contract propagation/integration strategy first.
- Absolutely no fetch/pull/push, remote Git, commit, PR, branch switch, reset/clean/stash/rebase, DB changes, or external prompt-enhancer during audit; separate permission for each action later.

## Facts about the active Party feature (to avoid wrongly duplicating)
- Typed Person `POST /api/v1/Parties/people`: required 1–200 chars `Idempotency-Key`, tenant-scoped durable receipt, same exact payload + key returns original encrypted PartyId, changed payload+key 409. `FullName` retained, optional structured names, independent DisplayName. Atomic quota/root/child/receipt SaveChanges.
- Typed Org `POST /api/v1/Parties/organizations`: legalName required; displayName optional; atomic root+subtype+quota; **no durable idempotency**. Frontend sending header doesn't change that.
- Safe `GET /api/v1/Parties/{id}/profile` encrypted canonical ID and name/type, not DOB/isMinor/tax/raw GUID.
- P1 Codex fixes verified by agent: 310 Party tests/6 API tests, quota concurrency error stable `422` for quota, root delete hides child and restore displays, legacy person detail FLS HTTP success remains **unverified due to unexpected 404**.
- Legacy `POST /api/v1/Parties` still root-only, frontend generic PartyService creation caller remains per latest backend report, though Antigravity later reported typed creation dialogs; need reconcile actual usages.
- Person Details raw GUID legacy response still exists alongside additive encryptedPartyId; FLS only removes sensitive fields when restrictions configured, seeded defaults empty.
- User said previously applied database migrations; later Codex made no DB changes. Don't falsely claim runtime parity of all 3 providers.
- Organization retry requires safe contract; global foundation track evaluates it. Party feature track must not block unrelated UI/security tasks while waiting.

## User's explicit latest plan
User asks this conversation to produce an exhaustive ZIP and opening message for a **new parallel shared-infrastructure chat**, and to **keep original Party conversation here**. User will return and say “خلاص تم” to resume the Party thread and obtain the next Codex prompt. Do not confuse the two trajectories.
