# Workspace decision ledger

## Operations frontend and authentication

The React 19, Vite and TanStack Router migration landed in development through SCRIPE#76. SCRIPE#77 records the four merged child revisions. The experimental sibling was removed. The [frontend audit](../../SCRIPE-Frontend/docs/migration-audit.md) records the comparison and its limitations.

Keep the existing brand, English and Arabic translations, RTL support, tenant isolation and backend authorization. Use the native route tree under `src/routes`. Deploy the Vite client together with the Node host for document policies and the five session and federation handlers. The trusted proxy terminates TLS, handles rate limits and sends other API and hub requests to .NET.

Development integration checks do not authorize production deployment. Validate the proxy, cookies, sign-in and refresh in staging. Before retrying any failed CRM write, verify persistence and replay behavior. Use test-mode Stripe accounts for verification.

## Database update orchestration

[ADR-051](../../docs/adr/ADR-051-database-update.md) proposes one CLI entry point for migration, scoped RLS enforcement, environment-specific seeding and live verification. Provider DDL and isolation probes stay in the API. Production roles remain externally managed.
