# Venue & Academy remediation explainer

## Conclusion

V-2, V-3, V-4, V-5, V-6 and A-3 were implementation defects and are fixed with focused regression coverage. A-1 is an idempotent seeding/configuration issue; A-2 is expected fail-closed authorization with improved UX; V-1 and QA-01 have code coverage but require a live PostgreSQL/API runtime for final acceptance.

## Evidence panels

1. **Concurrency and lifecycle:** set-based identity session stamps remove stale-row collisions; facility deletion checks active schedulable resources and archives only orphaned profiles.
2. **Operator feedback:** slot options derive from policy, dialogs stay open on failed deletion, and Venue/Academy forms render localized field and RFC problem-detail errors.
3. **Verification boundary:** focused tests pass; Docker/PostgreSQL/JWT prerequisites are required for HTTP, browser, CORS, and retry acceptance.

## Sources

- `SCRIPE-Backend/src/Core/Core.Infrastructure/Persistence/UnitOfWork.cs:105-169`
- `SCRIPE-Backend/src/Modules/Identity/Identity.Infrastructure/Persistence/Repositories/AdminRepository.cs:120-166`
- `SCRIPE-Backend/src/Modules/Venue/Venue.Infrastructure/Persistence/Repositories/FacilityRepository.cs:199-238`
- `SCRIPE-Frontend/src/modules/venue/operations-calendar/src/presentation/viewmodels/useClickToBookViewModel.ts:81-230`
- `docs/SCRIPE_VENUE_ACADEMY_TEST_REPORT.md`
