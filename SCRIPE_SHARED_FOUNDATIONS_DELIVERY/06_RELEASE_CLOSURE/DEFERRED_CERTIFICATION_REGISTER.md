# Deferred Certification Register — 2026-10-21

This register separates verified scoped implementation evidence from certification that remains outside the final PostgreSQL-first closure. It does not alter the historical strict DoD (**2/37**) or imply a completion percentage.

| Item | Status | What is verified | What remains / owner or environment |
|---|---|---|---|
| PostgreSQL module acceptance | SCOPED PASS | Finance 18/18 (Stage 313); Venue 14/14 (311); OrganizationCore HTTP/search 4/4 (310); committed-audit redelivery/dedup 2/2 (315). Communication initial migration applied through SCRIPE CLI and read-only status verified on its named scratch (317). | These cases do not cover every module path, security combination, audit failure, or production scale. |
| Venue confirmed-reschedule acceptance | NOT_VERIFIED / TESTHOST BLOCKED | Focused test project compiled under stable .NET SDK 10.0.400. | Both SDK-selected and stable SDK runs ended at the VSTest testhost connection timeout after 90 seconds; no assertions or migration result. Reopen only after testhost execution is restored. |
| Backend build and Core tests | PASS WITH WARNINGS | Stable .NET SDK 10.0.400 Release solution build exit 0, 0 errors, 46 warnings; Core.Application tests 367/367 exit 0, target net10.0 (Stage 318). | Warnings include analyzer/deprecation items and test-asset NU1902/NU1903 advisories. Bounded production-assets scan did not find those cited versions; no full dependency audit was performed. |
| Frontend | SCOPED PASS | Stage 308: 2,782/2,782 tests. Stage 300 records TypeScript and production build success. | No build/test rerun in final reconciliation; browser/API E2E and complete live Party adoption remain unverified. |
| Git provenance | UNVERIFIED | Owner authorized `Feature/Party`; the bounded status command did not retain usable output. No retry was made. | Exact branch/HEAD, baseline, full diff and untracked inventory require owner-side read-only export when available. |
| Party isolation and adoption | PARTIAL / OWNER-OWNED | Stage reports identify no Party-owned source changes and include scoped consumer compatibility checks. | Full path-level isolation awaits Git export. Party Contacts/Search production adoption and owner approval remain outside this implementation closure. |
| SQL Server runtime | NOT_VERIFIED | Existing source/build and historical selected LocalDB facts are documented in stage reports. | Current final migration and behavior suite must be run against an approved SQL Server target before certification. |
| Oracle runtime | NOT_VERIFIED | Provider architecture/source review only. | Requires an approved Oracle runtime and provider-specific migration/behavior acceptance. |
| Docker / Redis runtime | DEFERRED | Existing configuration/source review is retained in prior reports. | Runtime validation awaits those services being available. |
| Broad security matrix | NOT_VERIFIED | Selected tenant, PBAC/FLS, replay authorization, audit redelivery and metadata-redaction tests pass in cited stages. | No exhaustive cross-module permission/feature/quota/FLS and adversarial isolation matrix is claimed. |
| Production readiness | NOT_CERTIFIED | No production deployment or production database mutation occurred in final closure. | Operational rollout, monitoring, backup/recovery and deployment signoff are separate release gates. |

## Final warning classification — 2026-10-21

The stable .NET 10 Release solution build recorded in Stage 309 passed with **0 errors and 46 warnings**. The bounded final test build also compiled the Venue test assembly before testhost startup failed. Observed warning classes include obsolete SkiaSharp API use (`CS0618`, such as `ChartRenderer` and `ImageService`), EF Core raw-interpolation analyzer warnings (`EF1002` in schema/outbox DDL), and test-asset NU1902/NU1903 advisories for cryptography packages. These are not build failures. The EF1002 sites interpolate configured/module schema identifiers into provider DDL; no request-controlled source or exploitable path was established in this bounded review, so classify as a security-sensitive follow-up rather than a confirmed critical vulnerability. The Stage 309 production-assets scan did not resolve the cited advisory versions, but it was not a full dependency audit. No warning was suppressed or quality gate weakened.

## Closure rule

These items are deferred certifications or owner-owned adoption tasks; they do not authorize an open-ended implementation cycle. Reopen engineering only when the Git export or a specific runtime result demonstrates a concrete defect or a scoped acceptance requirement is explicitly selected by the owner.
