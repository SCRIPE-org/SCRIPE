# Database RLS terminology check — 2026-10-22

Status: bounded read-only source and migration-text search; no application code, migrations, or database state changed. This note clarifies the difference between SCRIPE's existing EF Core filters and database-native Row-Level Security (RLS).

## Finding

The checked SCRIPE backend implements tenant isolation primarily through EF Core global query filters in `BaseDbContext.ApplyTenantFilters` (`SCRIPE-Backend/src/Core/Core.Infrastructure/Database/BaseDbContext.cs:350-486`) and per-module DbContext calls. This is application/ORM query filtering. It is not evidence that SQL Server, PostgreSQL, or Oracle independently reject a query that omits the EF predicate.

Core also contains `ApplyRowSecurityFilters` (`BaseDbContext.cs:526-645`), but the 17 concrete module DbContexts found by the bounded census call `ApplyTenantFilters` and 0 call `ApplyRowSecurityFilters`; no production Department/Owner marker adopter was found. Despite the comment at `BaseDbContext.cs:516` referring to “row-level security filtering,” this helper constructs EF query expressions. It does not create database security policies.

A targeted search of backend C# and SQL sources/migrations for common provider-native policy constructs (`CREATE POLICY`, `ENABLE/FORCE ROW LEVEL SECURITY`, Oracle `DBMS_RLS`, SQL Server security predicates/policies, and session-context policy wiring) found no matches. This is source-search evidence, not a database catalog inspection; no database exists in this environment. It does not prove that an external deployment has no manually provisioned policy outside the repository.

## Why this distinction matters

- EF global filters protect ordinary EF queries only when the concrete DbContext applies them and the path does not bypass or replace them. `IgnoreQueryFilters`, raw/provider access, external jobs, and other stores require explicit authorization and tenant predicates.
- A DepartmentId column or Studio “DepartmentScoped” choice does not enforce anything by itself. Current module contexts do not wire the generic inner-scope filter, and the generic helper is not database-native RLS.
- With SQL Server, PostgreSQL, and Oracle as supported providers, provider-specific RLS can be evaluated as supplementary defense only after confirming equivalent semantics, trusted session-context binding, connection-pool reset behavior, migration ownership, and integration tests on each provider. It must not be represented as present or as the only authorization layer today.

## Brainstorm recommendation

Describe the current architecture as **EF tenant query filters plus explicit application authorization**, not database RLS. Build the shared tenant/Branch/Department/Owner policy in the backend and enforce it across reads, writes, bulk operations, jobs, exports, and bypasses. If database-native RLS is later selected as an additional control, document it as a separate provider capability and prove tenant context cannot be spoofed or leak across pooled connections. Never let a UI option imply database-level protection.

## Coverage limits

This check searched checked-in backend source and migration files for conventional provider policy syntax. It did not inspect external database catalogs, deployment-created policies, generated runtime DDL, every dynamic SQL/provider API, or live behavior. No test or build was run because this was a terminology/source inventory update.
