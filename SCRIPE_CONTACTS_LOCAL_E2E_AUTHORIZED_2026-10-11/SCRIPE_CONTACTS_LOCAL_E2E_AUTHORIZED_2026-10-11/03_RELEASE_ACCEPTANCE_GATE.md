# Contacts Local Runtime / CRM Readiness Acceptance Gate

| ID | Mandatory runtime evidence | Pass only when |
|---|---|---|
| CT-01 | Typed Person, FullName, replay | HTTP→local persisted DB with stable Party ID, duplicate/replay test |
| CT-02 | Typed Organization, separate LegalName + durable receipt | schema actually applied, replay & conflict and quota verified on configured provider |
| CT-03 | Active frontend avoids root-only generic creation | instrumented real UI calls; legacy API external deprecation remains explicitly open |
| CT-04 | Picker name-only Person/Org lookup | real tenant-scoped encrypted Party ID and true name filtering; phone/email NOT supported |
| CT-05 | ContactPoint and supported relationships | saved/read and truthful separate-write handling; Representative/Company affiliation BLOCKED, not a pass |
| CT-06 | Tenant/permissions/FLS/feature/quota | real host/auth/DB negative test matrices, not only mocked assertions |
| CT-07 | Actual visual design & localization | dark and light modes correctly labeled; SCRIPE theme tokens, real screenshots, Arabic RTL, mobile, keyboard and focus |
| CT-08 | Cross-stack persisted journey | real Chromium→frontend→API→local DB, reload and re-read, logs + screenshots; zero request mocks in real track |
| CT-09 | Stable selection & CRM contract | source+real local persisted ID verified, cross-module persistence representation / token rotation risk explicitly bounded |

**Decision:** Basic CRM front-end design was already allowed. CRM *local core contact linking development* may proceed after CT-01,02,03,04,06,08,09 pass and CT-05's genuine contact-method part passes; explicitly defer org-representative feature if not needed for CRM first wave. Full CRM acceptance still requires planned affiliation, phone/email search according to feature scope and provider/runtime parity as release policy demands. Do not invent an absolute 100% label.

**Exclusions:** no changes to other modules' business logic, no remote DB, no remote Git, no production deployment or destructive reset of existing data.
