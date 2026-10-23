# QA and evidence reconciliation contract

This is an audit, not an implementation or release approval. Do not fix application code, migrate databases, commit, push, or change existing work. Read AGENTS.md and relevant verification rules first. Droprompt configured helper is absent; skipped.

## Inputs
- BACKEND_REVIEW_v1.md
- HIERARCHY_REVIEW_v1.md
- FRONTEND_REVIEW_v1.md
- User's requested comparison against both root Ultimate Master Blueprint documents.

## Required audit questions
1. Is TenantId still the authoritative isolation boundary? What exceptions exist, and which claims can actually be demonstrated?
2. Are branch and department policy interfaces used by real entities and called by the runtime? Are read, write, bulk, import, background, search and cache paths aligned?
3. Is owner identity a creator audit field or an explicit reassigned owner? Do current interfaces and generators agree?
4. Are parent/child tenants supported? What authorization permits parent access, and are ancestor/descendant relationships verified?
5. Are feature availability, actor permissions, row scope and resource quotas each enforced on the server?
6. Which seeded quotas actually affect branch/department/subtenant creation, including concurrent creation? What numeric limits are default seeds versus effective tenant configuration?
7. Are Studio choices truthful across schema normalization, persisted blueprint, templates and compiled output?
8. Does switching tenant or branch invalidate or partition UI, API and background caches?
9. Which findings are confirmed code defects, unsupported advertised capabilities, future requirements, or unverified risks?
10. Which files and tests were fully inspected? Do not convert search matches into line-by-line review coverage.

## Verification
Inspect actual solution paths and scripts. Attempt required repository gates where safe and feasible, record exact command/exit/stdout and environmental failures. Do not perform automatic fixes or migrations. Before running db status or universal check, inspect their implementations for side effects. Do not disclose secrets or connection strings from output. Keep logs in this audit folder.

Requested gates: Release backend build; frontend production build; read-only migration status; backend tests using matching build configuration; frontend tests; universal repository check. Supplement with focused existing tenancy/organization/Studio tests where useful. Record unrun tests honestly. A failed environment check cannot prove an application defect, and successful builds cannot prove isolation.

Independently reproduce the highest impact reported findings by following their call paths. No need to rerun a test already proven on unchanged code. Write QA_REVIEW_v1.md with final evidence verdicts, limits, regression tests still required and prioritized remediation gates. Return compressed summary and report path.
