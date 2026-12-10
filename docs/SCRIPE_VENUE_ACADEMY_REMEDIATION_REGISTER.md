# SCRIPE Venue & Academy Remediation Register

| ID | Change | Primary files | Verification | Status |
|---|---|---|---|---|
| V-1 | Retry-aware acceptance contexts and retry-strategy test names | `SCRIPE-Backend/tests/Venue.Application.Tests/Persistence/VenuePostgreSqlAcceptanceTests.cs` | PostgreSQL acceptance blocked by Docker/env | Implemented; pending runtime |
| V-2 | Atomic set-based successful-session stamps | `Identity.Infrastructure/Persistence/Repositories/{AdminRepository,UserRepository}.cs`; session issuer partials | `ConcurrentSessionPersistenceTests`: 2 passed | Complete |
| V-3 | Active-resource guard, orphan profile archival, localized conflict | Venue facility repository/interface/handler/resources + lifecycle tests | Lifecycle 1 passed; focused Venue set 57 passed | Complete |
| V-4 | Policy/timezone-derived click-to-book grid | `clickToBookIntents.ts`, `useClickToBookViewModel.ts`, `BookingCourtStep.tsx` | Focused slot tests passed | Complete |
| V-5 | Venue profile, Academy location and season feedback | Venue profile, locations, seasons views/view-models/locales | Focused frontend tests passed; TypeScript passed | Complete |
| V-6 | Preserve delete dialog on failure and map protected dependencies | `ResourceCard.tsx`, `ResourceDetailView.tsx`, `venueErrorMapper.ts` | Mapper/detail regression tests passed | Complete |
| A-1 | Clarified canonical empty state and seeding runbook | Sports setup locales/view + canonical seeder evidence | SportsCore focused tests: 2 passed | Configuration follow-up |
| A-2 | Actionable branch-scope errors without weakening PBAC | External locations VM/view/locales | Academy focused tests: 3 passed | Complete |
| A-3 | Season validation/server error rendering | Seasons view/VM/locales/tests | Season view tests: 2 passed | Complete |
| QA-01 | Explicit test-only CORS loopback allowlist | `TestWebApplicationFactory.cs`, `TestingCorsConfigurationTests.cs` | Compile/source review; runtime blocked | Implemented; pending runtime |

## Required target-environment follow-up

1. Free host disk and start Docker Desktop.
2. Provide an isolated PostgreSQL instance and the documented test connection variables.
3. Provide a test-only `Jwt:Secret` through the harness environment (never commit it).
4. Run the exact matrix in `SCRIPE_VENUE_ACADEMY_TEST_REPORT.md`, then attach browser captures for V-4/V-5/V-6/A-1/A-2/A-3.
5. Run `scripe db seed --module SportsCore -e production` only after confirming the target database and migration receipt.
