# SCRIPE Academy — S0–S4 UAT Defect & Issue Log
**Tracking Phase**: Owner-Led User Acceptance Testing (Sprints 0 through 4)  
**Status**: ACTIVE (Zero Open Defects Logged Pre-UAT)  

---

## 1. Severity Definitions

- **P0 — Blocker**: Prevents core workflow execution (e.g. data loss, crash, security breach, financial integrity violation).
- **P1 — Critical**: Severe defect with no viable workaround (e.g. broken state transition, incorrect capacity calculation).
- **P2 — Major**: Feature functional but degraded, or awkward workaround required.
- **P3 — Minor**: Cosmetic, minor styling alignment, or copy typo that does not impede execution.

---

## 2. Issue Tracking Table

| Issue ID | Scenario | Severity | Description | Steps to Reproduce | Expected Behavior | Actual Behavior | Resolution State |
|---|---|:---:|---|---|---|---|:---:|
| *Example* | *UAT-XX* | *P1* | *Sample defect description* | *1. Step A, 2. Step B* | *Expected result* | *Actual result* | *Open / Resolved* |
| *(None)* | — | — | *No defects logged prior to Owner UAT execution.* | — | — | — | **CLEAN** |

---

## 3. Log Maintenance Instructions

1. During manual execution of `S0_S4_OWNER_UAT_RUNBOOK.md`, any test case failing or exhibiting unexpected behavior must be recorded in the table above.
2. Include exact tenant, branch, entity IDs, and user account used during the test.
3. Attach screenshot or API error payload if applicable.
4. **Never paste credentials, real minors' identities, medical details, or payment card numbers into this issue log.**
