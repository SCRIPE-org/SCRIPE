# ADR-051 — Database update orchestration

Proposed for [SCRIPE-1183](https://scripe.atlassian.net/browse/SCRIPE-1183) on 2027-01-01.

## Context

A successful EF migration can leave the application role unable to read tables. Applying an RLS policy alone does not grant access. A single successful connection also says nothing about runtime roles in other databases.

## Decision

The CLI selects one persistence target or all discovered targets with Core first. It builds the API once, checks migration history, migrates each selected context and asks the API to enforce policies. The API owns provider DDL, connection resolution, runtime role checks, canaries and seeder registration. The CLI passes module names, never database credentials on the command line. The web client has no deployment responsibilities.

Single mode uses the shared provider and isolated schemas. Multi mode uses per-module provider overrides and falls back to the shared provider. The API groups operations by database connection and provider. Explicit provider selection must agree with configuration.

Development and Local repair grants for existing roles and include development fixtures. UAT defaults to system data. Production requires confirmation and externally provisioned roles. Production prohibits demo and repeat seeding. A named migration implies migration-only mode because current seeders may require newer columns.

## Operational consequences

A lock in the API working directory serializes updates in that checkout. Deployment orchestration must serialize separate hosts or worktrees targeting the same database. The command stops at the first failed step. Earlier databases may already be migrated. Correct the reported stage and retry, or use the reviewed database recovery plan. Reverting a CLI commit cannot undo applied DDL or seeded data.

Verification requires known migration status, complete policy coverage and a successful isolation probe. Two successful seed executions test replay, without asserting row-level equivalence. Use an isolated database for destructive recovery tests.
