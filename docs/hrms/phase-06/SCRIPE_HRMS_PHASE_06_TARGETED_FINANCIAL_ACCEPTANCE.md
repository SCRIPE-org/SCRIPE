# SCRIPE HRMS — Phase 06 Targeted Financial & Security Acceptance

## Mission
Continue from the implemented Phase 06 baseline. Do **not** rewrite the HRMS module, redesign its UI, add a global tax rules engine, or begin unrelated features. Complete a **bounded financial correctness and security acceptance pass** before any operational sign-off or real payroll finalization.

Existing Antigravity execution report claims 401 backend tests passed, 94 frontend tests passed, three sprints implemented, and PostgreSQL migrations applied. Treat these as reported evidence, not as proof of statutory correctness. Inspect actual code and existing evidence rather than repeating broad discovery.

## Gate A — Egyptian statutory tax calculation (release-blocking)

Review the actual implementation of `EgyptianStatutoryCalculator` and `docs/hrms/phase-06/EGYPT_PAYROLL_STATUTORY_RULES_2026.md` against the official documents, including:

- Egyptian Tax Authority Law No. 7/2024 (amending Income Tax Law No. 91/2005, Article 8 and Article 13), official text: https://eta.gov.eg/sites/default/files/2024-03/law_no.7-2024.pdf
- Egyptian Tax Authority Law No. 151/2026 and any official corrigendum; verify **which articles** were changed and **whether they actually modify salary brackets**: https://www.eta.gov.eg/ar/content/qwanyn-aldrybt-ly-aldkhl
- ETA official 2026 private-sector monthly wage tax calculation forms: https://www.eta.gov.eg/ar/payroll-forms

**Specific discrepancy to resolve:** The execution summary lists only a simple progressive bracket table ending at 25% above EGP 400,000. Law 7/2024 contains an additional 27.5% bracket above EGP 1.2 million, **and income-band-dependent removal of lower brackets** for high-income cases (at EGP 600k, 700k, 800k, 900k, and 1.2m). Verify the taxable-income definition, the correct threshold comparisons, application of the annual personal exemption (including applicable lawful exceptions), and required rounding (including rounding of annual net income down to the nearest EGP 10). Do not simply append a 27.5% rate without implementing the correct bracket selection.

Document the actual legal basis, official source, effective date, taxable base, rounding order, and applicability of each statutory deduction. Prove the EGP 10,000 and EGP 30,000 example vectors *and* a table of audited values immediately below/at/above every high-income band transition. Cross-check representative examples against the ETA's 2026 private-sector official methodology. Any unverified formula must **fail closed / block payroll finalization**, not silently produce a supposedly compliant net salary.

## Gate B — Social insurance and payroll item applicability (release-blocking)

Verify 2026 limits of EGP 2,700–16,700 per month and correct 2025 limits of EGP 2,300–14,500 (not EGP 2,000) against the National Organization for Social Insurance: https://www.nosi.gov.eg/ar/News/Pages/2025-11-30.aspx . Review amendments effective in 2026 and confirm applicability.

Check that `insurable wage` is calculated from legally applicable earnings and employee eligibility, **not simply assumed equal to gross cash pay**. Check employee/employer contributions separately (ordinary 11%/18.75% rates only for applicable categories), effective date switching, statutory exemptions, and handling of missing or uncertain eligibility. Verify whether the 0.05% Martyrs Fund contribution applies to the employee category and on what wage base (including the legal exclusion for certain daily/irregular workers). No employer-side amounts may reduce employee net pay.

Re-check Monthly / Daily / Hourly payroll source measurements, partial periods, unpaid leave, adjustments, approved overtime, recurring vs one-time compensation, and deductions for duplication or incorrect proration. Ensure salary sources and leave settlement liabilities are not silently overwritten or treated as paid merely because a reference exists.

## Gate C — Financial immutability, reconciliation and permissions (release-blocking)

Verify with targeted backend integration tests:

1. Draft generation and recomputation are deterministic, decimal-safe and idempotent; approved/finalized run snapshots and their source values are immutable.
2. Only authorized payroll approvers may finalize or override a review block. Any override has a reason, actor, time and precise affected employee(s); no silent bypass of invalid statutory calculations.
3. Payroll run is tenant-isolated and employee-scoped; employees cannot request each other's payslips by manipulating IDs. General staff/HR viewers cannot see gross, net, bank, statutory or salary details without required permissions. Test list, detail, payslip and export projections **on the backend**.
4. A payment reference remains explicitly **Unverified** until independently verified by Finance; it never implies actual settlement. Verify the resulting permissions and isolation at the relevant boundaries, avoiding unnecessary Finance integration changes.
5. Never silently use an `Outstanding` or `Identified for Settlement` leave balance as `Paid`/`Extinguished`. Keep future payroll settlement traces reversible/auditable without modifying already finalized snapshots.

Use SCRIPE's current Clean Architecture / AstraFlow CQRS / Result / secure-ID, permission, tenant and Nexus MVVM conventions. Do not introduce cross-module foreign keys or an alternate compensation source of truth.

## Gate D — Runtime evidence and environment gates

Perform a focused real-PostgreSQL payroll acceptance workflow using **safe disposable test fixtures** and never reset or delete the main `SCRIPE_SHARED` database:

- Create/reuse a controlled employee fixture with approved salary and recorded attendance/leave facts.
- Generate a draft, inspect per-line gross/tax/employee insurance/employer insurance/net reconciliation, change one draft input, recompute, finalize after authorized review, show payslip, then change upstream input and verify finalized results stay frozen.
- Test an employee without necessary insurance/tax data: require a review or lawful documented fallback, never invent a compliant value.
- Verify tenant and payroll-role isolation; include self-service authorization probes if self-payslip is enabled.
- Run targeted regression suites, PostgreSQL integration tests (the four env-gated tests if they remain relevant), backend build, frontend TypeScript, frontend production build, and a minimal browser smoke test on existing screens in EN/AR, dark/light, and mobile.
- Inspect actual `git status` and the cumulative Phase 01–06 changes; do **not** claim a clean tree if there are uncommitted changes. Do **not** commit/push/merge/open PR without authorization.
- Identify SQL Server/Oracle as **not runtime verified** unless tested against actual instances. Avoid destructive migrations or rewriting applied migrations.

## Deliverables

Update (do not replace) `docs/hrms/phase-06/PHASE_06_FINAL_ACCEPTANCE.md` with:

- Line-by-line **legal-source-to-code mapping** including article/section, URL, effective date, and policy decision.
- Reproducible payroll golden vectors, including every high-income bracket threshold, boundary, rounding and applicable exception tested.
- Exact test commands, exit codes, raw pass/fail/skip counts, PostgreSQL and browser evidence, and any provider limitations.
- All confirmed defects and targeted fixes, with changed files.
- A candid verdict: **ACCEPTED FOR EGYPTIAN PAYROLL OPERATION** only if all statutory, money-integrity, privacy, and runtime gates pass; otherwise **IMPLEMENTED — FINANCIAL ACCEPTANCE BLOCKED** with exact blockers. A green build or two low-income golden vectors are not enough.

Do not start new functionality or repeat a broad review. Once the bounded verification and required minimal repairs are done, stop and report.
