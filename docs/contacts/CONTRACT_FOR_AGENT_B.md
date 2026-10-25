# Party Shared Search Contract for Agent B

This note records current runtime contracts for scaffolding support. Party adoption is module-owned. A generator must not fabricate Party field policy, tenant scope, FLS, normalization decisions, migration history, or Party business semantics.

## Source-verified Core surface

- Target: .NET 10; source has no declared semantic API/package version.
- `Core.Application.Search.MultilingualSearchNormalizer` (`SCRIPE-Backend/src/Core/Core.Application/Search/MultilingualSearchNormalizer.cs`): `CurrentProfileVersion == 3`; `TryNormalize(string? input, out NormalizedSearchText normalized, int profileVersion = CurrentProfileVersion)`. Raw input is bounded to 256 characters and 16 tokens.
- `Core.Application.Search.MultilingualSearchMatcher` (`.../MultilingualSearchMatcher.cs`): `TryMatch(NormalizedSearchText query, NormalizedSearchText candidate, out MultilingualSearchMatch match)`; requires profile 3 and uses a minimum score of 7000. This is a name ranking signal, not identity equivalence.
- `Core.Application.Abstractions.IEntityLookupProvider` (`SCRIPE-Backend/src/Core/Core.Application/Abstractions/IEntityLookupRegistry.cs`): provider reports `HandledKeys`, defaults `EnforcesScopeInSearchQuery` and `EnforcesFieldVisibilityForResolution` to `false`, and implements scoped `SearchAsync(EntityLookupRequest, EntityLookupScope, CancellationToken)` and `ResolveAsync(string, Guid, EntityLookupScope, CancellationToken)`. Search max is 256 characters; Core clamps page size to the shared `PagedResult` bound. `IEntityLookupRegistry.SearchAsync(EntityLookupRequest, CancellationToken)` and `.ResolveAsync(string, Guid, CancellationToken)` remain the consumer API.
- Current contact helpers are pure contracts only: `ContactSearchNormalizer` profile 1; `TryNormalizeEmail(string?, out NormalizedSearchEmail)` and `NormalizePhone(string?, string? regionCode)` require the caller’s explicit policy. `ContactDuplicateCandidateScorer.TryScore(...)` ranks an already authorized candidate set only; it does not fetch, authorize, identify, or merge Party records.

## Verified Party adopter

- Owner: PartyKernel. Stable keys: `party.person`, `party.organization`.
- Real provider classes: `PartyKernel.Application.Services.PartyPersonLookupProvider` and `PartyOrganizationLookupProvider`. They are wired from the PartyKernel application registration and delegate to `IPartyEntityLookupReader`; the Infrastructure implementation is `PartyKernel.Infrastructure.Persistence.PartyEntityLookupReader`.
- Safety declarations are `true` only because the reader applies resolved tenant/platform scope, active/deleted/type-coherence/root-profile predicates and explicit FLS-derived field allowlists inside the query before name matching, count/rank/page, and by-ID projection. Do not copy these declarations to generated providers without equivalent executable query behavior and negative tests.
- Party’s dedicated `/people/lookup` and `/organizations/lookup` preserve its encrypted canonical root Party ID. The generic shared entity picker returns encrypted entity-reference IDs through the Core endpoint. Neither path exposes raw GUIDs.
- Derived persistence is module-owned `partykernel.PartyLookupSearchTerms`, with profile version and field key in its key/index. Generated provider migration artifacts exist for PostgreSQL, SQL Server and Oracle. The term index contains search-only derived values; canonical/display identity is unchanged. A bounded 1–500 super-admin backfill command exists; completion and legacy-writer coverage are not yet verified.
- Module-owned searchable fields are allowlisted names only. Party phone region, email local-part semantics, duplicate review policy, candidate DB-work guarantee and merge semantics are unresolved and remain out of generator scope.

## Minimum generated-consumer acceptance

Require an owning-module query adapter that takes the resolved `EntityLookupScope`; never generate an unrestricted global `IQueryable`. Test authorization before provider dispatch, exact tenant/platform scope before count and paging, deleted/foreign/not-found equivalence, FLS before search and by-ID projection, empty-safe-field fail-closed behavior, stable ordering/page bounds, and provider declarations rejected when defaults remain false. For multilingual name use, test Arabic marks/digits and English typo bounds against provider-backed queries, and model profile-version/backfill ownership explicitly. Candidate count caps do not prove bounded database work. A generator must not scaffold contact indexes or duplicate/merge behavior without owner policy.

## Current evidence and limits

Source and the live PostgreSQL API search test identify the Party adopter and safety boundary. The Party lookup API acceptance previously passed 1/1 against the configured local PostgreSQL DB. The profile-row concurrency 500 has a source fix in `PartyKernelUnitOfWork`; its post-fix PostgreSQL test is still pending because the isolated xUnit run stalls before discovery. A real browser run is also pending refresh of the local DPAPI login fixture. No public Core signature changed in this Party continuation.
