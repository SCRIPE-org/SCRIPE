# Stage 48 — Conservative contact search normalization

**State:** PARTIAL — shared pure primitives and unit evidence are complete; no module uses them in a contact database search path yet.  
**Date:** 2026-10-15

## Actual stage scope

Add the missing conservative phone/email search-key helpers called out by the Party/Contacts handoff. Keep them in Core Application as deterministic derivation only: no canonical-value mutation, ownership assertion, global uniqueness, deduplication, Party policy, or persistence. Preserve the current branch-name search implementation.

## Decisions and ownership

- Core owns reusable deterministic normalization rules and profile versions. The owning module still controls fields, tenant/PBAC/FLS predicates, persistence/indexes, and candidate policy.
- Email profile 1 preserves local-part case and plus/dot characters, converts the domain to lower-case IDNA ASCII, and rejects malformed/bounded-out input. It does not rewrite aliases or validate mailbox ownership.
- Phone profile 1 strips only bounded presentation separators and maps Unicode decimal digits. A usable key requires an explicit valid region; unresolved values have no search key. The key is region-scoped digits, not E.164 and not proof of ownership.
- No phone parsing dependency was added. Existing frontend `libphonenumber-js` use is not duplicated into backend validation without an adopting use case.

## Files and behavior

- `SCRIPE-Backend/src/Core/Core.Application/Search/ContactSearchNormalizer.cs`: adds `TryNormalizeEmail`, `NormalizePhone`, versioned result types, explicit invalid/unresolved states, and input limits.
- `SCRIPE-Backend/tests/Core.Application.Tests/Search/ContactSearchNormalizerTests.cs`: covers IDN and Unicode local-part behavior, case/alias preservation, malformed email, region-required phones, Arabic decimal digits, formatting, unsupported characters and bounds.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/02_ACCEPTANCE/SCRIPE_SHARED_FOUNDATIONS_FINAL_ACCEPTANCE_LEDGER.md`: changes `SRCH-02` from NOT_IMPLEMENTED to PARTIAL with the tests and missing adopter stated.
- `SCRIPE_SHARED_FOUNDATIONS_DELIVERY/03_HANDOFFS/PARTY_CONTACTS_SHARED_SEARCH_COVERAGE_AND_HANDOFF.md`: records the exact symbols, semantics, current tests, and continued Party-owned adoption.

## Verification

- `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore --filter FullyQualifiedName~ContactSearchNormalizerTests --logger "console;verbosity=normal"` — exit 0, 20 passed, 0 failed, 0 skipped.
- `dotnet test tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore --logger "console;verbosity=minimal"` — exit 0, 325 passed, 0 failed, 0 skipped.
- `dotnet build tests\Core.Application.Tests\Core.Application.Tests.csproj --no-restore --verbosity minimal` — exit 0, 0 errors; existing dependency and migration warnings remain.
- These helpers are pure code and require no PostgreSQL operation. No database was accessed for this stage.

## Architecture, compatibility, and limits

The implementation adds one focused helper in Core Application, introduces no project/package dependency, and leaves the existing canonical values untouched. Returned keys are sensitive contact data; callers must enforce authorization and avoid logging them. Profile identifiers permit future explicit evolution, but callers must persist the version alongside derived data if they adopt these keys. Email local-part Unicode normalization and case equivalence are deliberately not performed; malformed or unsupported inputs fail closed. Phone region scoping does not establish international/national equivalence, and no E.164 result is emitted.

No production consumer is wired. No contact schema, index, HTTP contract, or Party source is changed. `SRCH-02` remains PARTIAL and `SEARCH-CONTACT` remains unaccepted until an owning module adopts the helper with PostgreSQL-backed field permission, tenant scope, and result-leakage tests. Do not use these helpers to deduplicate or merge records.

## Next justified work

Continue search acceptance with real PostgreSQL verification through the lookup registry and registered host composition, then measure a bounded OrganizationCore candidate query plan/relevance corpus. Contact-helper production adoption requires a module-owned, field-authorized search use case; do not add one speculatively.
