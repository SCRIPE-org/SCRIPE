# Stage 164 — Core and OrganizationCore test-host timeout

**State:** Verification blocked; no implementation changes made.

**Purpose:** Execute a focused Core multilingual/contact normalization unit slice and current OrganizationCore PostgreSQL search acceptance without broad suite reruns.

| Gate | Exact scope | Result |
|---|---|---|
| Core unit tests | `MultilingualSearchNormalizerTests`, `MultilingualSearchMatcherTests`, and `ContactSearchNormalizerTests`; Release, stable .NET SDK 10.0.400, existing build, no restore | **FAIL / NOT EXECUTED:** VSTest discovered one test assembly but could not connect to testhost after 90 seconds. Run aborted, exit 1, no tests discovered or executed, no assertion count. |
| OrganizationCore PostgreSQL acceptance | `Branch_search_runs_against_postgresql_and_is_transactionally_isolated` and `Fuzzy_lookup_tolerates_one_typo_and_scopes_before_candidate_ranking_and_count`; exact `SCRIPE_SHARED_SF_ORGCORE_TEST` scratch database derived from the configured development PostgreSQL connection, with only the process database name overridden | **FAIL / NOT EXECUTED:** VSTest discovered one test assembly but could not connect to testhost after 90 seconds. Run aborted, exit 1, no tests discovered or executed, no assertion count. |

The first OrganizationCore invocation emitted only existing `NU1902`/`NU1903` package advisories and exited 1 without a test summary. A diagnostic retry used the already-built assembly and detailed VSTest output; it confirmed the same 90-second test-host connection timeout. A separate launcher check initially failed before starting tests because its temporary SDK selector path was not found; it did not touch the repository or database and is not counted as a test run.

The selected PostgreSQL test target was `SCRIPE_SHARED_SF_ORGCORE_TEST`; the configured development database name was explicitly excluded as a target. Credentials and connection values were not emitted. No database contents were changed by the aborted test runs, and no running test process remained when checked after timeout.

No source, test, migration, dependency, frontend, or Party file changed in this stage. No build passed is claimed from these invocations. Prior successful Stage 151 search-provider evidence remains historical and is not superseded by a current-source pass. The Stage 163 PostgreSQL/SQL Server outbox acceptance remains the latest successful stage.

| DoD | Current |
|---|---:|
| Strict acceptance gates passed | **2/37 (5%)** |
| OrganizationCore search re-verification | **NOT VERIFIED** |
| Current Core search-unit verification | **NOT VERIFIED** |

**Disposition:** These restricted-run failures were later superseded for the exact focused Core and OrganizationCore facts by Stage 166, which ran the same checks outside the restricted process sandbox. Stage 166 passed Core **44/44** and OrganizationCore PostgreSQL **2/2** on PostgreSQL 18.6. No broader search claim follows from that rerun.
