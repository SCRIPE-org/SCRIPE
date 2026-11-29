# SCRIPE HRMS Full-System E2E/UAT Audit Pack

## Place in repository

Copy the two main files into `docs/hrms/full-system-uat/` inside the SCRIPE root. Keep existing acceptance documents unchanged.

## Usage

Provide Antigravity with this instruction: **Execute `docs/hrms/full-system-uat/ANTIGRAVITY_HRMS_FULL_SYSTEM_E2E_AUDIT_PROMPT.md` and its companion `HRMS_COMPREHENSIVE_SCENARIO_MATRIX.csv`. Open a real browser and complete the evidence-backed scenarios. Do not stop at planning; no feature-code changes or Git commits.**

## Scope

231 explicit scenario rows across 6 implemented phases plus environment, legacy compatibility, security, architecture, UX/accessibility and bounded performance. Each must finish PASS/FAIL/BLOCKED/NOT_RUN/NOT_APPLICABLE with evidence. Agent should expand scope to cover additional existing controls that are discovered.

### Coverage inventory

| Area | Scenarios |
|---|---:|
| ENV | 12 |
| LEG | 8 |
| EMP | 15 |
| ORG | 9 |
| JOB | 6 |
| LIF | 10 |
| CON | 9 |
| PII | 9 |
| DOC | 10 |
| SCH | 10 |
| ATT | 14 |
| LEV | 18 |
| CMP | 13 |
| DASH | 8 |
| PAY | 20 |
| TAX | 16 |
| SEC | 12 |
| UX | 14 |
| ARC | 12 |
| PERF | 6 |

## Safety

Isolated disposable test environment and fictional fixtures only. No production/shared DB wipes or uncontrolled financial transfers. Actual financial statutory production sign-off remains separate from functional UI acceptance.
