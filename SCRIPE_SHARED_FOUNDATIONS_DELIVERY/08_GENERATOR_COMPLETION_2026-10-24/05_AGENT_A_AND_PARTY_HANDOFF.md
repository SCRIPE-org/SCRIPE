# Agent A and Party Handoff

## Runtime contract verified for generator use

Source baseline: `SCRIPE-Backend/src/Core/Core.Application`, target `net10.0`; semantic Core API/package version is **NOT_DECLARED**. Agent A confirmed no public signature, namespace, package or API-version changes in its current migration-only work. Re-read source before using these APIs in future templates.

- `Core.Application.Abstractions.IEntityLookupRegistry`: `SearchAsync(EntityLookupRequest, CancellationToken) -> Task<Result<PagedResult<EntityLookupItem>>>`; `ResolveAsync(string, Guid, CancellationToken) -> Task<Result<EntityLookupItem>>`; `GetAvailableTypes()`.
- `Core.Application.Abstractions.IEntityLookupProvider`: `HandledKeys`; safety declarations default false; `SearchAsync(EntityLookupRequest, EntityLookupScope, CancellationToken) -> Task<PagedResult<EntityLookupRow>>`; `ResolveAsync(string, Guid, EntityLookupScope, CancellationToken) -> Task<EntityLookupRow?>`.
- `Core.Application.Search.MultilingualSearchNormalizer.TryNormalize(string?, out NormalizedSearchText, int profileVersion = CurrentProfileVersion)`; profiles 1/2/3, current 3, input bound 256 chars / 16 tokens.
- `Core.Application.Search.MultilingualSearchMatcher.TryMatch(NormalizedSearchText, NormalizedSearchText, out MultilingualSearchMatch)` and `TryScore(IReadOnlyList<string>, IReadOnlyList<string>, out int)`; current-profile scoring only, minimum 7000.
- `Core.Application.Search.ContactSearchNormalizer.TryNormalizeEmail(string?, out NormalizedSearchEmail)` and `NormalizePhone(string?, string? regionCode)`; email local-part is preserved, phone requires explicit region.
- `Core.Application.Search.ContactDuplicateCandidateScorer.TryScore(...)` scores only pre-authorized bounded candidates (max 200 input / 50 output); no identity or merge semantics.
- `Core.Application.Idempotency.IdempotencyKey.Create(Guid tenantId, string operationName, string? key)` and `ToStorageKey()` scope a key only; no durable receipt/replay protocol.

## Required module-owned decisions before a generator can enable more

Idempotency: operation identity; stable intent key; canonical business input fields, fingerprint/version; module receipt/index/retention; atomic Unit of Work; current-authority replay projection; quota/outbox/audit effects; ambiguous external side effects and conflict/retry policy.

Indexed search/contact: authorized searchable-field allowlist and FLS; tenant/Own/global scope; profile and stored-index version; migration/backfill/rollback; bounded DB query and plan; relevance/unique ties; contact region and email-local policy; privacy and review workflow. No auto-merge or uniqueness claim.

Events/audit: domain event meaning and capture point; producer transaction; provider delivery/correlation; consequential consumer Inbox transaction and dedup identity; retry/compensation; committed-effect audit data policy.

## Party handoff

Party/Contacts handoff does not adopt the generic Core lookup/search adapter. Party must own scope, PBAC/FLS, indexes/migrations, phone region, email semantics and review-only duplicate scoring. No Party source was changed. The user-facing contract note to Agent A is current-source evidence only; no runtime changes requested from Agent B.
