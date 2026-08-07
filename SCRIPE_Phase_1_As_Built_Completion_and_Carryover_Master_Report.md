> **SUPERSEDED — RECOVERED HISTORICAL EVIDENCE.** This document is not current-truth. It is
> preserved as historical evidence from the original Phase 1 execution attempt, written before
> — and with no knowledge of — the later system-recovery effort that audited and closed the
> real gaps behind this report's 1,099 unresolved "TBD" lines despite its own text declaring
> Phase 1 closed.
>
> **Current Phase 1 / system status is tracked in:**
> - `reports/system-recovery/SCRIPE_System_Recovery_Master_Ledger.md` — Stage 0 through Stage 5, complete.
> - `reports/SCRIPE_WAVE2_TOTAL_COMPLETENESS_SWEEP.md` — the completeness-sweep execution log.
>
> **A reader who wants current truth should follow, in this order:** current code → the Master
> Ledger above → the completeness-sweep doc above → the current Wave 2B authority stack (e.g.
> `reports/SCRIPE_Wave_2B_Implementation_Master_Plan.md`) — **not this file.**
>
> This banner is a forward pointer added after the fact; it marks supersession only. Everything
> below it is the original, unmodified as-built report and should be read as historical record,
> not present-tense fact.
>
> ---

# SCRIPE Phase 1 — As-Built Completion & Carryover Master Report

> **Document role:** Post-execution audit authority, evidence register, residual-debt catalogue, and carryover gate for the completed Foundation Refactor phase.

> **Administrative truth:** Phase 1 is closed as an executed phase. Following the completion of Wave 2A, the workspace now comprises **12 baseline-active modules** (Identity, Entitlements, Compliance, Communication, Integrations, Media, Organization Core, Party Kernel, HRMS Core, Custom Fields, Work Management, and Analytics) along with **2 business-deferred modules** (Marketplace and Plugins) which possess substantial surface area but remain business-deferred and are not considered fully active or UI complete without direct runtime evidence.

> **Critical limitation:** This document does not pretend that every planned file, endpoint, migration, test, permission, feature gate, UI screen, or operational control is complete. Only direct repository inspection and reproducible verification may promote an item to Verified Complete.

> **Relationship to current strategy:** Phase 1 was conceived under an older horizontal-foundation and Football Academy direction. Its useful architectural results remain valid, while its unfinished work must be reclassified against the current SCRIPE Sports Operations OS direction.

## 0. Executive Determination

Phase 1 must not be executed again from the historical plan. It must be audited as an already-performed refactor, reconciled with the actual repository, and closed through targeted carryover work only. Communication, Integrations, and Media are existing modules—not future module proposals. The next agent must discover their real depth, preserve working behavior, repair incomplete boundaries, and avoid rebuilding completed features merely because the historical plan still uses future tense. The active baseline consists of 12 baseline-active modules, with Marketplace and Plugins deferred.

| Question | Binding answer |
| --- | --- |
| Did Phase 1 happen? | Yes. The user confirms that the phase is complete and that Communication, Integrations, and Media were added. |
| Is the historical Phase 1 plan still executable? | No. It is a historical intent document and comparison baseline only. |
| Can all planned capabilities be marked complete now? | No. Each material claim needs code, migration, test, configuration, or runtime evidence. |
| Should missing items be silently added to Phase 2? | No. They must first be classified, prioritized, and assigned to a named carryover wave. |
| Should the agent refactor the three modules again? | Only where evidence proves an incomplete boundary, defect, unsafe implementation, or superseded design. |
| What blocks new product work? | Only Critical and Release-Blocking carryovers, not every cosmetic or future-depth enhancement. |

## 1. Authority, Scope, and Evidence Rules

### 1.1 Authority hierarchy for this audit

| Priority | Source | Use |
| --- | --- | --- |
| 1 | Actual source code, migrations, configuration, tests, generated artifacts, and command output | Truth about what exists and works. |
| 2 | SCRIPE Ultimate Master Blueprint | Current product, domain, architecture, ownership, and boundary authority. |
| 3 | SCRIPE Sports Operations OS — Release 1 Master Execution Blueprint | Current release requirements and required capability depth. |
| 4 | Facility, Multi-Sport Academy, and Football Intelligence MVP Blueprints | Vertical consumption requirements. |
| 5 | This As-Built Report | Audit method, evidence register, completion classification, and carryover authority. |
| 6 | Historical Phase 1 plan and old implementation plan | Intent baseline only; never override actual code or current architecture. |

### 1.2 Evidence grades

| Grade | Name | Minimum evidence | Permitted claim |
| --- | --- | --- | --- |
| E0 | Uninspected | No repository evidence collected | Unknown only |
| E1 | Existence | File/project/module registration exists | Exists, not necessarily functional |
| E2 | Static consistency | Build or static inspection confirms references and contracts | Compiles/appears wired |
| E3 | Automated behavior | Relevant unit/integration/architecture tests pass | Verified behavior under tested conditions |
| E4 | Operational proof | Runtime smoke test, provider sandbox, migration application, or end-to-end flow passes | Operationally verified |
| E5 | Production evidence | Observed production telemetry, audit logs, and rollback readiness | Production-proven |

No item may be called “Verified Complete” below E3. Provider-dependent communication, webhook, storage, and migration behaviors normally require E4.

### 1.3 Completion statuses

| Status | Definition | Action |
| --- | --- | --- |
| Verified Complete | Required scope exists and has sufficient evidence | Preserve; regression-test during later changes |
| Complete with Deviation | Outcome exists but implementation differs from historical plan | Document deviation; accept or create correction |
| Partially Complete | Meaningful subset exists but required behavior or layers are missing | Create bounded carryover item |
| Exists but Unverified | Code exists without adequate evidence | Run targeted verification before changing |
| Missing | Required capability has no implementation | Schedule only if still required by current release |
| Broken | Implementation exists but build, tests, runtime, security, or contract is failing | Prioritize by severity |
| Superseded | Historical requirement no longer matches current architecture or release | Do not implement; record replacement |
| Deferred | Valid future capability not required for Release 1 | Keep outside critical path |
| Duplicate/Obsolete | Old implementation remains after replacement | Remove safely after dependency proof |

### 1.4 Prohibited audit behavior

- Marking a whole module complete because its project folder exists.

- Using the historical checklist as proof of execution.

- Rewriting working modules to match old filenames exactly.

- Conflating a successful build with tenant isolation, authorization, security, or runtime correctness.

- Assuming all three database providers have valid migrations because one provider builds.

- Assuming frontend permission constants match backend seeders by visual similarity.

- Assuming docs describe the actual code.

- Adding Facility, Academy, or Football concerns directly into Communication, Integrations, or Media.

- Moving platform subscription billing out of Entitlements during this audit.

- Creating cross-module EF navigation properties to “finish” integrations.

## 2. Known As-Built Baseline

### 2.1 Confirmed current module inventory

| Layer | Module | Known status | Audit posture |
| --- | --- | --- | --- |
| Core Platform | Identity | Pre-existing production/foundation module | Verify communication extraction and remaining boundary debt |
| Core Platform | Entitlements | Pre-existing production/foundation module | Verify fences and platform-vs-business billing separation |
| Core Platform | Compliance | Pre-existing module | Verify hooks consumed by new modules |
| Extensibility | Plugins | Pre-existing foundation module | No Phase 1 rebuild |
| Extensibility | Marketplace | Pre-existing foundation module | No Phase 1 rebuild |
| Foundation | Communication | Added in Phase 1 | Audit full-stack depth and provider behavior |
| Foundation | Integrations | Added in Phase 1 | Audit APIs, webhooks, keys, secrets, and event handling |
| Foundation | Media | Added in Phase 1 | Audit storage, access control, quotas, and lifecycle |

### 2.2 Confirmed decisions retained

| Decision | Disposition |
| --- | --- |
| Communication owns human-facing delivery infrastructure | Retained |
| Integrations owns API keys, webhooks, external connections, and machine-to-machine integration | Retained |
| Media owns raw binary storage; Documents owns business document semantics | Retained |
| Identity consumes communication through shared contracts rather than owning providers | Retained |
| OpenWA operates as a separate adapter service | Retained, subject to implementation evidence |
| Single database now, multi-database-ready module architecture | Retained |
| No cross-module EF navigation or direct table reads | Retained |
| Old frontend messaging UI may be selectively preserved while ownership and data contracts change | Retained |

### 2.3 Known facts that are not sufficient proof

| Known statement | Still must verify |
| --- | --- |
| Communication module exists | Domain depth, DI ownership, delivery logs, templates, preferences, jobs, tests, UI, migrations |
| Integrations module exists | API key hashing, secret handling, webhook signing, retries, logs, incoming endpoints, tests |
| Media module exists | Provider abstraction, R2/S3 behavior, access grants, quotas, content validation, deletion, tests |
| Phase 1 is complete | Whether residual critical debt remains before new work |
| Eight modules exist | Whether registry, CLI, permissions, docs, build, migrations, and runtime all agree |

## 3. Audit Operating Procedure

### 3.1 Mandatory sequence

```text
1. Read current governing documents in authority order.
2. Snapshot repository state, branch, commit, working tree, SDK/tool versions, and environment assumptions.
3. Inventory backend projects, frontend modules, Flutter packages if present, migrations, tests, docs, and CLI templates.
4. Map every historical Phase 1 requirement to actual artifacts.
5. Run static boundary and dependency analysis.
6. Run builds and targeted tests before modifying code.
7. Inspect database migrations for every supported provider.
8. Execute provider-independent runtime smoke tests.
9. Execute configured provider sandbox tests where credentials/environment permit.
10. Classify every audit item using the status and evidence scales in this document.
11. Produce findings before implementation.
12. Convert only approved, current, non-deferred findings into carryover work packages.
13. Fix Critical and Release-Blocking carryover in dependency order.
14. Re-run the complete verification matrix.
15. Publish final As-Built closure evidence and update the implementation master plan.
```

### 3.2 Repository snapshot record

| Field | Required value |
| --- | --- |
| Repository root | Absolute or workspace-relative path |
| Branch | Current branch |
| Commit SHA | Exact commit audited |
| Dirty state | List uncommitted files |
| Backend SDK | Exact .NET SDK/runtime |
| Frontend runtime | Node/package manager versions |
| Flutter runtime | Flutter/Dart versions if repository exists |
| Database providers | Configured and supported providers |
| Operating system | Audit environment |
| Timestamp | UTC |
| Agent/model | Execution identity |

### 3.3 Baseline commands

```bash
git status --short
git rev-parse --abbrev-ref HEAD
git rev-parse HEAD
scripe list modules
scripe build backend
scripe build frontend
scripe build cli
scripe test backend
scripe test frontend
scripe arch-check
scripe validate-locales
scripe validate-locales --docs
scripe check
```

If a command does not exist or behaves differently, record the exact output and discover the repository-supported equivalent. Never invent a successful result.

## 4. Master Audit Matrix

### 4.1 Communication

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| COM-001 | Module/project registration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-002 | Domain entities and invariants | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-003 | Application commands and queries | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-004 | Provider abstractions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-005 | SMTP production sender | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-006 | Development email sender | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-007 | SMS/Twilio sender | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-008 | Push abstraction | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-009 | In-app notification capability | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-010 | WhatsApp abstraction boundary | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-011 | Template lifecycle and versions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-012 | Template variable validation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-013 | Delivery logs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-014 | Delivery attempts and retry policy | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-015 | Suppression/bounce handling | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-016 | Notification preferences | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-017 | Channel configuration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-018 | Secret encryption | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-019 | Tenant isolation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-020 | Permissions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-021 | Feature gates | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-022 | Quotas | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-023 | Controllers/endpoints | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-024 | Background jobs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-025 | Migrations | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-026 | Frontend templates | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-027 | Frontend composer | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-028 | Frontend send flows | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-029 | Frontend logs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-030 | Locales | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-031 | Docs portal | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-032 | Unit tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-033 | Integration tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-034 | Provider smoke tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| COM-035 | Observability | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.2 Integrations

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| INT-001 | Module/project registration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-002 | Integration connection model | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-003 | API key generation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-004 | API key hashing | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-005 | API key scope validation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-006 | API key expiry/revocation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-007 | Outgoing webhook model | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-008 | Event subscriptions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-009 | Webhook signature generation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-010 | Delivery attempts | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-011 | Retry/backoff | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-012 | Dead-letter handling | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-013 | Incoming webhook endpoints | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-014 | Incoming authentication modes | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-015 | Replay protection | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-016 | Payload limits | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-017 | IP allow-list/CIDR validation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-018 | Secret encryption and rotation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-019 | OAuth credential storage | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-020 | Event normalization | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-021 | Idempotency | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-022 | Tenant isolation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-023 | Permissions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-024 | Feature gates | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-025 | Quotas | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-026 | Controllers/endpoints | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-027 | Background jobs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-028 | Migrations | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-029 | Frontend API keys | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-030 | Frontend outgoing webhooks | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-031 | Frontend incoming webhooks | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-032 | Frontend delivery logs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-033 | Locales | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-034 | Docs portal | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-035 | Unit tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-036 | Integration tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-037 | Security tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| INT-038 | Observability | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.3 Media

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| MED-001 | Module/project registration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-002 | Media file metadata | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-003 | Provider abstraction | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-004 | Local provider | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-005 | S3/R2 provider | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-006 | Azure/GCS placeholders or support truth | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-007 | Upload sessions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-008 | Chunked upload | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-009 | MIME/type validation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-010 | Size limits | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-011 | Hash/deduplication behavior | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-012 | Virus scanning hook | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-013 | Access grants | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-014 | Signed/temporary links | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-015 | Download authorization | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-016 | Tenant isolation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-017 | Owner/context references | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-018 | Storage quota enforcement | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-019 | Retention/deletion | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-020 | Orphan cleanup | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-021 | Soft-delete cleanup | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-022 | Streaming/range requests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-023 | Image metadata/thumbnails if implemented | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-024 | Permissions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-025 | Feature gates | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-026 | Quotas | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-027 | Controllers/endpoints | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-028 | Background jobs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-029 | Migrations | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-030 | Frontend file library | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-031 | Frontend upload | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-032 | Locales | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-033 | Docs portal | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-034 | Unit tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-035 | Integration tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-036 | Provider smoke tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| MED-037 | Observability | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.4 Identity Extraction

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| IDE-001 | Identity no longer owns provider implementations | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-002 | Core communication contracts remain neutral | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-003 | Identity DI resolves senders through Communication | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-004 | Authentication email flows | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-005 | Password reset | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-006 | Email verification | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-007 | Magic link | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-008 | Tenant/admin invitations | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-009 | OTP/SMS flows | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-010 | Signup/trial notifications | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-011 | No circular module dependency | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-012 | No duplicate sender registration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-013 | No obsolete Identity sender files | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-014 | Configuration ownership | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| IDE-015 | Regression tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.5 Entitlements Boundary

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| ENT-001 | Platform subscription billing remains in Entitlements | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-002 | Platform editions/features/quotas remain in Entitlements | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-003 | Platform leads are fenced for future Party/CRM migration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-004 | Tenant business plans are fenced for Catalog/Pricing migration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-005 | Business commission records are fenced for Finance migration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-006 | No new business features added to fenced entities | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-007 | Migration strategy documented | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-008 | No premature data move | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-009 | Feature gates for new modules registered | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| ENT-010 | Quotas for new modules registered | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.6 Frontend Restructure

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| FRO-001 | Old messaging module inventory | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-002 | Communication directory and registry | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-003 | Integrations directory and registry | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-004 | Media directory and registry | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-005 | Webhooks removed from Communication ownership | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-006 | Reusable UI preservation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-007 | Data/repository rewrite correctness | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-008 | API endpoint registry | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-009 | Permission constants | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-010 | Navigation | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-011 | Route guards | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-012 | Lazy loading/code splitting | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-013 | EN/AR parity | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-014 | RTL behavior | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-015 | Old imports removed | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-016 | Dead routes removed | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| FRO-017 | Build passes | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.7 Permissions and Access

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| PER-001 | Backend permission providers | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-002 | Seeded permission codes | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-003 | Frontend permission constants | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-004 | Controller attributes/policies | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-005 | Feature-gate order | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-006 | Quota-check order | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-007 | Tenant scope | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-008 | Branch scope readiness | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-009 | Sensitive field masking readiness | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-010 | Audit logging | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-011 | Default role assignment | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-012 | Permission migration/seed upgrade | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| PER-013 | Denied-path tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.8 Database and Migrations

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| DAT-001 | Separate DbContext per module | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-002 | Connection-string keys | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-003 | Migration assemblies | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-004 | SQL Server migrations | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-005 | PostgreSQL migrations | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-006 | SQLite migrations if supported | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-007 | Idempotent migration application | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-008 | Rollback/down migration policy | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-009 | Indexes and uniqueness | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-010 | Tenant-scoped uniqueness | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-011 | No cross-module foreign keys | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-012 | Seed idempotency | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-013 | Existing data compatibility | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DAT-014 | Migration smoke test | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.9 CLI and Tooling

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| CLI-001 | Module generator creates projects | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-002 | Frontend module generator | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-003 | Permission constants template | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-004 | Permission provider template | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-005 | API/controller conventions | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-006 | DbContext/migration wiring | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-007 | Module registry update | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-008 | Dry-run behavior | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-009 | Idempotency | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-010 | Generated code compiles | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-011 | CLI tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| CLI-012 | Documentation/help text | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.10 Docs and Localization

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| DOC-001 | Communication docs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-002 | Integrations docs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-003 | Media docs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-004 | Architecture module registry | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-005 | OpenWA adapter decision | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-006 | Media vs Documents distinction | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-007 | English content | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-008 | Arabic content | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-009 | Locale registration | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-010 | No stale messaging terminology | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-011 | No false capability claims | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-012 | Docs match actual endpoints | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| DOC-013 | Docs build/validation | Code path + command/test/runtime evidence | TBD | E0 | TBD |

### 4.11 Quality and Operations

| ID | Audit item | Required evidence | Status | Evidence grade | Finding / carryover |
| --- | --- | --- | --- | --- | --- |
| QUA-001 | Backend build | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-002 | Frontend build | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-003 | CLI build | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-004 | Backend tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-005 | Frontend tests | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-006 | Architecture checks | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-007 | Locale checks | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-008 | Lint/static analysis | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-009 | Security scanning if available | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-010 | Structured logging | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-011 | Metrics | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-012 | Tracing/correlation IDs | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-013 | Health checks | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-014 | Provider health | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-015 | Rate limiting | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-016 | Retry visibility | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-017 | Alerting readiness | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-018 | Runbooks | Code path + command/test/runtime evidence | TBD | E0 | TBD |
| QUA-019 | Backup/restore implications | Code path + command/test/runtime evidence | TBD | E0 | TBD |

## 5. Communication As-Built Audit Specification

### 5.1 Intended ownership

Communication owns human-directed message composition, template rendering, channel selection, provider dispatch, delivery attempts, delivery outcomes, preferences, suppression, and communication audit data. It must remain generic. Booking, academy, football, identity, finance, and other consumers provide context and variables but do not move their domain truth into Communication.

### 5.2 Required boundary checks

- Identity may reference a neutral message-dispatch contract but not Communication infrastructure classes.

- Communication may reference actor and tenant identifiers but must not import Identity entities or DbContext.

- Integrations owns webhooks and external machine connections; Communication must not regain webhook ownership.

- OpenWA adapter communication must enter through Integrations normalization before Communication routing where applicable.

- Provider settings must not leak secrets through DTOs, logs, frontend state, or exception text.

- Message logs must not become an unrestricted store of sensitive rendered content.

- Retries must be idempotent or otherwise protect against unintended duplicate sends.

- System authentication messages must not be disabled by ordinary tenant marketing preferences.

### 5.3 Mandatory identity-flow regression matrix

| Flow | Expected communication | Evidence | Result |
| --- | --- | --- | --- |
| Admin password reset | One valid reset message; no duplicate; token not logged | Integration/E2E test + delivery record | TBD |
| User email verification | Verification message resolves correct template and tenant context | Integration/E2E test | TBD |
| Magic link | Time-bound link sent through neutral dispatcher | Integration/E2E test | TBD |
| Tenant/admin invitation | Correct invitation and branding context | Integration/E2E test | TBD |
| OTP/SMS | Configured provider or explicit development fallback | Provider sandbox or integration test | TBD |
| Signup/trial notices | Correct sender role and correlation | Test + log inspection | TBD |

### 5.4 Communication carryover candidates

| Candidate | Default priority | Decision rule |
| --- | --- | --- |
| Provider secret encryption and masking | Critical | Release-blocking if plaintext secrets exist |
| Delivery retry idempotency | High | Required before operational notification dependence |
| Booking/academy template contexts | Later Release 1 slice | Add only after core communication contracts are stable |
| Push and in-app depth | Medium/Deferred | Implement only to required Release 1 depth |
| WhatsApp/OpenWA adapter | High but separate track | Do not embed adapter into API process |
| Suppression and bounce processing | High for production email | May be limited for transactional-only pilot with explicit risk |
| Bulk marketing | Deferred | Not a prerequisite for Sports Operations MVP |

## 6. Integrations As-Built Audit Specification

### 6.1 Intended ownership

Integrations owns tenant-scoped external connections, API credentials, incoming and outgoing webhooks, normalized external events, sync jobs, provider credentials, retries, and delivery/failure evidence. It must not become the owner of booking, payment, communication, or academy state.

### 6.2 API key security requirements

- Raw keys displayed only once

- Stored value hashed, not reversibly encrypted unless protocol requires retrieval

- Constant-time comparison

- Tenant and scope binding

- Expiration and revocation

- Last-used metadata without secret exposure

- Rotation path

- Rate limiting

- Audit events

- Frontend never persists raw key after creation dialog closes

### 6.3 Webhook security requirements

- HMAC signing for outgoing deliveries

- Timestamp and replay protection where protocol supports it

- Exponential retry with bounded attempts

- Dead-letter or terminal failed state

- Payload size limits

- Content-type policy

- Secret rotation

- Redacted headers and payload fields

- Idempotency keys

- Per-tenant rate limits

- SSRF protection for outgoing URLs

- Private-network and loopback blocking

- TLS requirements

- Delivery correlation IDs

### 6.4 Incoming webhook carryover decision

The historical Phase 2 plan placed IncomingWebhookEndpoint under Phase 2. Current classification: this is an Integrations capability and therefore a Phase 1 carryover/hardening item if required by a Release 1 provider. It does not depend on Organization merely to resolve TenantId. Build it before dependent integrations, not as a generic blocker for all product work.

## 7. Media As-Built Audit Specification

### 7.1 Intended ownership

Media owns bytes, metadata, upload/download mechanics, provider abstraction, storage quota enforcement, access grants, lifecycle cleanup, and low-level media security. It does not own document approval, athlete records, venue galleries, evaluation semantics, or business retention policy definitions; those consumers hold references and policy context.

### 7.2 Critical storage checks

- No user-controlled storage key path traversal

- Tenant-scoped object keys or equivalent isolation

- Server-side MIME and signature validation

- Configurable file size limits

- Signed link expiry

- Authorization re-check before grant creation

- Private-by-default storage

- Hash integrity

- Provider error normalization

- Orphan upload cleanup

- Deletion and retention behavior

- R2/S3 endpoint and region correctness

- Range request safety

- No public bucket dependency for protected files

### 7.3 Release 1 consumption readiness

| Consumer | Needed Media capability | Phase 1 audit result |
| --- | --- | --- |
| Facility Operations | Venue/resource images and incident attachments | TBD |
| Booking | Optional booking/contract attachments | TBD |
| Academy | Athlete photos and evidence attachments | TBD |
| Football Intelligence | Evaluation evidence and report assets | TBD |
| Documents later | Stable MediaFile references and access grants | TBD |

## 8. Identity Extraction Reconciliation

### 8.1 File and dependency discovery queries

```bash
# Adapt paths to repository layout
rg -n "SmtpEmailSender|TwilioSmsSender|DevEmailSender|DevSmsSender|SmsSettings" .
rg -n "IEmailSender|ISmsSender|IMessageDispatcher" .
rg -n "Identity\.Infrastructure.*Communication|Communication\.Infrastructure.*Identity" src
rg -n "AddScoped<.*Email|AddSingleton<.*Email|AddTransient<.*Email" src
rg -n "messaging" SCRIPE-Frontend/src tools docs
```

### 8.2 Acceptance conditions

- Exactly one active production registration for each provider contract per runtime mode

- Identity handlers compile without direct provider knowledge

- No duplicate hosted jobs or sender registrations

- Configuration binding is owned and documented by Communication

- Historical Identity sender implementation files are removed or explicitly deprecated

- All authentication flows preserve behavior and tenant branding

- Failure behavior does not reveal tokens or secrets

## 9. Entitlements Boundary Fence Reconciliation

### 9.1 Entities to locate and classify

| Entity | Expected future owner | Phase 1 action | Audit result |
| --- | --- | --- | --- |
| PlatformLead | Future Party/CRM or platform sales context | Fence only; no premature migration | TBD |
| LeadActivity | Future Party/CRM platform sales | Fence only; no premature migration | TBD |
| LeadCommunicationLog | Future Party/CRM platform sales | Fence only; no premature migration | TBD |
| TenantPlan | Future Catalog/Pricing business offering | Fence only; no premature migration | TBD |
| TenantPlanFeature | Future Catalog/Pricing | Fence only; no premature migration | TBD |
| TenantPlanPrice | Future Catalog/Pricing | Fence only; no premature migration | TBD |
| TenantPlanPromotion | Future Catalog/Pricing | Fence only; no premature migration | TBD |
| TenantPlanVersion | Future Catalog/Pricing | Fence only; no premature migration | TBD |
| CommissionInvoice | Future Finance where still conceptually valid | Fence only; no premature migration | TBD |
| CommissionLedgerEntry | Future Finance | Fence only; no premature migration | TBD |
| PlatformCommission | Future Finance/platform commercial policy review | Fence only; no premature migration | TBD |

### 9.2 Things that must remain in Entitlements

- SCRIPE platform editions

- Platform features and quotas

- Tenant subscription to SCRIPE

- Platform invoices and payment transactions for SCRIPE subscription

- License/entitlement resolution

- Capability pack enablement

## 10. Frontend As-Built Reconciliation

### 10.1 Expected ownership map

| Historical area | Current owner | Required check |
| --- | --- | --- |
| messaging/email-composer | communication/message-composer or equivalent | No stale imports; UI adapted to current contracts |
| messaging/message-templates | communication/templates | Template models and endpoints align |
| messaging/notification-sender | communication/send | Unified channel behavior |
| messaging/webhooks | integrations/webhooks | No Communication ownership |
| new API keys UI | integrations/api-keys | Scopes and one-time key display secure |
| new media UI | media | Upload/library permissions and routes align |

### 10.2 Permission reconciliation algorithm

```text
1. Export or inspect every backend permission provider and seeded code.
2. Extract every frontend permission constant and route/menu requirement.
3. Normalize exact strings without changing case or plurality silently.
4. Produce sets: backend-only, frontend-only, both.
5. Inspect every protected endpoint for the intended permission.
6. Inspect default roles and migration/seed upgrade behavior.
7. Add automated parity test or generator validation.
8. Never “fix” only the frontend string without checking existing seeded data compatibility.
```

## 11. Database and Migration Reconciliation

### 11.1 Required provider matrix

| Module | SQL Server | PostgreSQL | SQLite/other configured provider | Applied to clean DB | Upgrade from pre-Phase-1 DB |
| --- | --- | --- | --- | --- | --- |
| Communication | TBD | TBD | TBD | TBD | TBD |
| Integrations | TBD | TBD | TBD | TBD | TBD |
| Media | TBD | TBD | TBD | TBD | TBD |

### 11.2 Migration acceptance rules

- Migration history is deterministic

- Every module migration resides in the correct assembly/provider path

- No cross-module foreign keys

- Indexes include TenantId where uniqueness is tenant-scoped

- Secrets are never seeded in plaintext

- Seeders are idempotent

- Upgrade path preserves existing Identity communication configuration or explicitly migrates it

- Down/rollback strategy is documented even if destructive rollback is prohibited

- Clean database and upgrade database both tested

## 12. Architecture Compliance Reconciliation

### 12.1 Dependency rules

```text
Allowed:
Domain <- Application <- Infrastructure
Host/API -> module Application and composition roots
Modules -> neutral Core contracts/events/IDs

Forbidden:
Communication -> Identity.Infrastructure
Integrations -> Communication.Infrastructure
Media -> Documents implementation
Any module -> another module DbContext/repository/table
Cross-module EF navigation or FK
Frontend presentation -> raw HTTP outside data/service layer where architecture forbids it
```

### 12.2 Multi-database readiness checks

- Separate DbContext

- No cross-module transaction assumption without orchestration

- Connection string key per module

- No cross-module SQL joins

- Outbox/inbox or reliable integration strategy documented where needed

- ID references tolerate data being physically separated

- Migrations independently executable

## 13. Security and Compliance Reconciliation

| Control | Communication | Integrations | Media | Evidence | Carryover |
| --- | --- | --- | --- | --- | --- |
| Secret storage and rotation | TBD | TBD | TBD | TBD | TBD |
| PII in logs | TBD | TBD | TBD | TBD | TBD |
| Rendered message body retention | TBD | TBD | TBD | TBD | TBD |
| Webhook payload retention | TBD | TBD | TBD | TBD | TBD |
| Media access grants | TBD | TBD | TBD | TBD | TBD |
| Tenant isolation | TBD | TBD | TBD | TBD | TBD |
| Authorization bypass tests | TBD | TBD | TBD | TBD | TBD |
| Rate limiting | TBD | TBD | TBD | TBD | TBD |
| SSRF defense | TBD | TBD | TBD | TBD | TBD |
| Replay defense | TBD | TBD | TBD | TBD | TBD |
| Malware scanning hook | TBD | TBD | TBD | TBD | TBD |
| Data deletion/retention | TBD | TBD | TBD | TBD | TBD |
| Audit event integrity | TBD | TBD | TBD | TBD | TBD |
| Admin export controls | TBD | TBD | TBD | TBD | TBD |
| Development provider safety | TBD | TBD | TBD | TBD | TBD |
| Production fallback safety | TBD | TBD | TBD | TBD | TBD |
| Error redaction | TBD | TBD | TBD | TBD | TBD |
| Correlation IDs without sensitive values | TBD | TBD | TBD | TBD | TBD |

## 14. Observability and Operations Reconciliation

| Signal | Required behavior | Audit result |
| --- | --- | --- |
| Structured logs | Module, tenant-safe correlation, operation, provider, status; no secrets | TBD |
| Metrics | Send/delivery/failure, webhook attempts, storage usage, upload/download failures | TBD |
| Tracing | Cross-module and provider correlation where tracing stack exists | TBD |
| Health checks | Provider/config/dependency health without leaking credentials | TBD |
| Alerts | Sustained delivery failures, dead letters, storage failures, quota anomalies | TBD |
| Runbooks | Provider outage, key rotation, webhook replay, storage recovery | TBD |
| Cleanup jobs | Visible schedules, last run, failure handling | TBD |

## 15. Test and Verification Catalogue

| Area | Domain unit | Application handler | Repository integration | Tenant isolation | Permission denied | Feature gate denied | Quota denied | Concurrency/idempotency | Provider sandbox | Failure/retry | Security abuse | Migration clean install | Migration upgrade | Localization/RTL | E2E smoke |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Communication | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Integrations | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Media | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Identity regression | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Frontend | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CLI | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Migrations | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |

## 16. Historical Plan Requirement Mapping

The following mapping is a reconciliation template. The agent must attach real paths and evidence rather than copying the historical wording.

| Requirement ID | Area | Requirement | Source intent | Actual artifact(s) | Status/evidence | Carryover ID |
| --- | --- | --- | --- | --- | --- | --- |
| H-0001 | Communication | Module/project registration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0002 | Communication | Domain entities and invariants | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0003 | Communication | Application commands and queries | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0004 | Communication | Provider abstractions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0005 | Communication | SMTP production sender | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0006 | Communication | Development email sender | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0007 | Communication | SMS/Twilio sender | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0008 | Communication | Push abstraction | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0009 | Communication | In-app notification capability | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0010 | Communication | WhatsApp abstraction boundary | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0011 | Communication | Template lifecycle and versions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0012 | Communication | Template variable validation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0013 | Communication | Delivery logs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0014 | Communication | Delivery attempts and retry policy | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0015 | Communication | Suppression/bounce handling | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0016 | Communication | Notification preferences | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0017 | Communication | Channel configuration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0018 | Communication | Secret encryption | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0019 | Communication | Tenant isolation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0020 | Communication | Permissions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0021 | Communication | Feature gates | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0022 | Communication | Quotas | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0023 | Communication | Controllers/endpoints | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0024 | Communication | Background jobs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0025 | Communication | Migrations | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0026 | Communication | Frontend templates | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0027 | Communication | Frontend composer | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0028 | Communication | Frontend send flows | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0029 | Communication | Frontend logs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0030 | Communication | Locales | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0031 | Communication | Docs portal | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0032 | Communication | Unit tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0033 | Communication | Integration tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0034 | Communication | Provider smoke tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0035 | Communication | Observability | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0036 | Integrations | Module/project registration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0037 | Integrations | Integration connection model | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0038 | Integrations | API key generation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0039 | Integrations | API key hashing | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0040 | Integrations | API key scope validation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0041 | Integrations | API key expiry/revocation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0042 | Integrations | Outgoing webhook model | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0043 | Integrations | Event subscriptions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0044 | Integrations | Webhook signature generation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0045 | Integrations | Delivery attempts | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0046 | Integrations | Retry/backoff | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0047 | Integrations | Dead-letter handling | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0048 | Integrations | Incoming webhook endpoints | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0049 | Integrations | Incoming authentication modes | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0050 | Integrations | Replay protection | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0051 | Integrations | Payload limits | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0052 | Integrations | IP allow-list/CIDR validation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0053 | Integrations | Secret encryption and rotation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0054 | Integrations | OAuth credential storage | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0055 | Integrations | Event normalization | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0056 | Integrations | Idempotency | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0057 | Integrations | Tenant isolation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0058 | Integrations | Permissions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0059 | Integrations | Feature gates | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0060 | Integrations | Quotas | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0061 | Integrations | Controllers/endpoints | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0062 | Integrations | Background jobs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0063 | Integrations | Migrations | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0064 | Integrations | Frontend API keys | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0065 | Integrations | Frontend outgoing webhooks | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0066 | Integrations | Frontend incoming webhooks | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0067 | Integrations | Frontend delivery logs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0068 | Integrations | Locales | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0069 | Integrations | Docs portal | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0070 | Integrations | Unit tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0071 | Integrations | Integration tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0072 | Integrations | Security tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0073 | Integrations | Observability | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0074 | Media | Module/project registration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0075 | Media | Media file metadata | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0076 | Media | Provider abstraction | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0077 | Media | Local provider | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0078 | Media | S3/R2 provider | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0079 | Media | Azure/GCS placeholders or support truth | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0080 | Media | Upload sessions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0081 | Media | Chunked upload | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0082 | Media | MIME/type validation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0083 | Media | Size limits | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0084 | Media | Hash/deduplication behavior | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0085 | Media | Virus scanning hook | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0086 | Media | Access grants | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0087 | Media | Signed/temporary links | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0088 | Media | Download authorization | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0089 | Media | Tenant isolation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0090 | Media | Owner/context references | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0091 | Media | Storage quota enforcement | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0092 | Media | Retention/deletion | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0093 | Media | Orphan cleanup | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0094 | Media | Soft-delete cleanup | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0095 | Media | Streaming/range requests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0096 | Media | Image metadata/thumbnails if implemented | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0097 | Media | Permissions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0098 | Media | Feature gates | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0099 | Media | Quotas | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0100 | Media | Controllers/endpoints | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0101 | Media | Background jobs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0102 | Media | Migrations | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0103 | Media | Frontend file library | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0104 | Media | Frontend upload | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0105 | Media | Locales | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0106 | Media | Docs portal | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0107 | Media | Unit tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0108 | Media | Integration tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0109 | Media | Provider smoke tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0110 | Media | Observability | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0111 | Identity Extraction | Identity no longer owns provider implementations | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0112 | Identity Extraction | Core communication contracts remain neutral | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0113 | Identity Extraction | Identity DI resolves senders through Communication | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0114 | Identity Extraction | Authentication email flows | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0115 | Identity Extraction | Password reset | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0116 | Identity Extraction | Email verification | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0117 | Identity Extraction | Magic link | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0118 | Identity Extraction | Tenant/admin invitations | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0119 | Identity Extraction | OTP/SMS flows | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0120 | Identity Extraction | Signup/trial notifications | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0121 | Identity Extraction | No circular module dependency | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0122 | Identity Extraction | No duplicate sender registration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0123 | Identity Extraction | No obsolete Identity sender files | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0124 | Identity Extraction | Configuration ownership | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0125 | Identity Extraction | Regression tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0126 | Entitlements Boundary | Platform subscription billing remains in Entitlements | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0127 | Entitlements Boundary | Platform editions/features/quotas remain in Entitlements | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0128 | Entitlements Boundary | Platform leads are fenced for future Party/CRM migration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0129 | Entitlements Boundary | Tenant business plans are fenced for Catalog/Pricing migration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0130 | Entitlements Boundary | Business commission records are fenced for Finance migration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0131 | Entitlements Boundary | No new business features added to fenced entities | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0132 | Entitlements Boundary | Migration strategy documented | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0133 | Entitlements Boundary | No premature data move | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0134 | Entitlements Boundary | Feature gates for new modules registered | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0135 | Entitlements Boundary | Quotas for new modules registered | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0136 | Frontend Restructure | Old messaging module inventory | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0137 | Frontend Restructure | Communication directory and registry | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0138 | Frontend Restructure | Integrations directory and registry | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0139 | Frontend Restructure | Media directory and registry | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0140 | Frontend Restructure | Webhooks removed from Communication ownership | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0141 | Frontend Restructure | Reusable UI preservation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0142 | Frontend Restructure | Data/repository rewrite correctness | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0143 | Frontend Restructure | API endpoint registry | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0144 | Frontend Restructure | Permission constants | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0145 | Frontend Restructure | Navigation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0146 | Frontend Restructure | Route guards | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0147 | Frontend Restructure | Lazy loading/code splitting | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0148 | Frontend Restructure | EN/AR parity | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0149 | Frontend Restructure | RTL behavior | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0150 | Frontend Restructure | Old imports removed | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0151 | Frontend Restructure | Dead routes removed | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0152 | Frontend Restructure | Build passes | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0153 | Permissions and Access | Backend permission providers | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0154 | Permissions and Access | Seeded permission codes | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0155 | Permissions and Access | Frontend permission constants | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0156 | Permissions and Access | Controller attributes/policies | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0157 | Permissions and Access | Feature-gate order | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0158 | Permissions and Access | Quota-check order | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0159 | Permissions and Access | Tenant scope | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0160 | Permissions and Access | Branch scope readiness | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0161 | Permissions and Access | Sensitive field masking readiness | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0162 | Permissions and Access | Audit logging | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0163 | Permissions and Access | Default role assignment | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0164 | Permissions and Access | Permission migration/seed upgrade | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0165 | Permissions and Access | Denied-path tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0166 | Database and Migrations | Separate DbContext per module | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0167 | Database and Migrations | Connection-string keys | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0168 | Database and Migrations | Migration assemblies | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0169 | Database and Migrations | SQL Server migrations | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0170 | Database and Migrations | PostgreSQL migrations | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0171 | Database and Migrations | SQLite migrations if supported | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0172 | Database and Migrations | Idempotent migration application | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0173 | Database and Migrations | Rollback/down migration policy | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0174 | Database and Migrations | Indexes and uniqueness | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0175 | Database and Migrations | Tenant-scoped uniqueness | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0176 | Database and Migrations | No cross-module foreign keys | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0177 | Database and Migrations | Seed idempotency | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0178 | Database and Migrations | Existing data compatibility | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0179 | Database and Migrations | Migration smoke test | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0180 | CLI and Tooling | Module generator creates projects | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0181 | CLI and Tooling | Frontend module generator | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0182 | CLI and Tooling | Permission constants template | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0183 | CLI and Tooling | Permission provider template | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0184 | CLI and Tooling | API/controller conventions | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0185 | CLI and Tooling | DbContext/migration wiring | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0186 | CLI and Tooling | Module registry update | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0187 | CLI and Tooling | Dry-run behavior | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0188 | CLI and Tooling | Idempotency | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0189 | CLI and Tooling | Generated code compiles | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0190 | CLI and Tooling | CLI tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0191 | CLI and Tooling | Documentation/help text | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0192 | Docs and Localization | Communication docs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0193 | Docs and Localization | Integrations docs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0194 | Docs and Localization | Media docs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0195 | Docs and Localization | Architecture module registry | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0196 | Docs and Localization | OpenWA adapter decision | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0197 | Docs and Localization | Media vs Documents distinction | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0198 | Docs and Localization | English content | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0199 | Docs and Localization | Arabic content | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0200 | Docs and Localization | Locale registration | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0201 | Docs and Localization | No stale messaging terminology | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0202 | Docs and Localization | No false capability claims | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0203 | Docs and Localization | Docs match actual endpoints | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0204 | Docs and Localization | Docs build/validation | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0205 | Quality and Operations | Backend build | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0206 | Quality and Operations | Frontend build | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0207 | Quality and Operations | CLI build | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0208 | Quality and Operations | Backend tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0209 | Quality and Operations | Frontend tests | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0210 | Quality and Operations | Architecture checks | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0211 | Quality and Operations | Locale checks | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0212 | Quality and Operations | Lint/static analysis | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0213 | Quality and Operations | Security scanning if available | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0214 | Quality and Operations | Structured logging | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0215 | Quality and Operations | Metrics | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0216 | Quality and Operations | Tracing/correlation IDs | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0217 | Quality and Operations | Health checks | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0218 | Quality and Operations | Provider health | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0219 | Quality and Operations | Rate limiting | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0220 | Quality and Operations | Retry visibility | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0221 | Quality and Operations | Alerting readiness | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0222 | Quality and Operations | Runbooks | Historical Phase 1 / implementation plan | TBD | TBD | TBD |
| H-0223 | Quality and Operations | Backup/restore implications | Historical Phase 1 / implementation plan | TBD | TBD | TBD |

## 17. Carryover Prioritization Model

### 17.1 Priority classes

| Class | Meaning | Examples | Execution rule |
| --- | --- | --- | --- |
| P0 Critical | Security, data corruption, tenant leakage, broken auth, unsafe migration | Plaintext secrets; cross-tenant media access; auth email failure | Fix before any new product implementation |
| P1 Release-Blocking | Required foundation for first vertical slices | Unusable provider abstraction; missing permission enforcement; broken migrations | Fix in Foundation Closure wave |
| P2 Near-Critical | Needed before dependent slice reaches integration | Incoming webhook for selected gateway; booking notification contracts | Schedule immediately before first consumer |
| P3 Quality Debt | Important but not blocking early vertical domain construction | Missing noncritical UI polish; incomplete optional metrics | Bundle into planned hardening sprint |
| P4 Deferred | Future depth or non-MVP capability | Bulk marketing; broad provider catalog | Do not place on Release 1 critical path |

### 17.2 Scoring factors

| Factor | Range | Question |
| --- | --- | --- |
| Security/Data risk | 0–5 | Could this expose data, credentials, tenant boundaries, or cause corruption? |
| Dependency centrality | 0–5 | How many Release 1 capabilities depend on it? |
| Operational failure | 0–5 | Could this stop authentication, messaging, integrations, or storage? |
| Migration risk | 0–5 | Could delayed correction make data migration harder? |
| Effort | 1–5 | Relative implementation and verification cost |
| Evidence uncertainty | 0–3 | How little do we know about actual behavior? |

Use scoring as decision support, not as a substitute for P0 judgment. A severe security flaw remains P0 regardless of total score.

## 18. Carryover Work Package Template

```text
## CO-XXX — <Outcome-oriented title>

- Priority: P0 / P1 / P2 / P3 / P4
- Source finding(s): <finding IDs>
- Current evidence: <paths, commands, tests, screenshots/logs>
- Problem: <observable gap, not historical-plan mismatch alone>
- Current architecture authority: <governing section/document>
- Desired outcome: <business and technical result>
- In scope: <bounded list>
- Out of scope: <explicit exclusions>
- Dependencies: <IDs>
- Migration impact: <none/schema/data/config>
- Security/compliance impact: <details>
- Backend tasks: <list>
- Frontend tasks: <list>
- CLI/tooling tasks: <list>
- Docs/localization tasks: <list>
- Tests: <list>
- Verification commands: <exact commands>
- Rollback/recovery: <plan>
- Acceptance criteria: <binary conditions>
- Evidence required for closure: <E3/E4/E5>
```

## 19. Recommended Foundation Closure Waves

### 19.1 Wave FC0 — Audit and evidence only

- Repository snapshot

- Module inventory

- Requirement mapping

- Build/test baseline

- Security scan

- Migration matrix

- Permission parity

- Initial carryover backlog

### 19.2 Wave FC1 — Critical boundary and security closure

- Auth communication regressions

- Secret exposure

- Tenant isolation

- Cross-module dependency violations

- Broken migrations

- Unsafe media access

- API key/webhook security defects

### 19.3 Wave FC2 — Release-blocking operational closure

- Provider dispatch/retry required by Release 1

- Media upload/access required by verticals

- Permission/feature/quota consistency

- Required incoming/outgoing integrations

- Observability for operational dependencies

### 19.4 Wave FC3 — Consumer contract readiness

- Booking and academy communication context contracts

- Facility/athlete media owner-reference patterns

- Payment/calendar/access-control integration contracts

- Event and idempotency standards

- Cross-tenant-safe references where needed

### 19.5 Wave FC4 — Nonblocking debt and documentation

- Optional channels/providers

- Bulk capabilities

- UI refinements

- Expanded docs

- Deferred cleanup after dependency proof

## 20. Gate to Revised Phase 2

Phase 2 may begin when all P0 items are closed, all P1 items are either closed or explicitly sequenced ahead of their consumers, the eight-module inventory builds consistently, Identity authentication regressions pass, migrations are safe for the chosen pilot provider, and no known tenant-isolation or secret-management defect remains open.

| Gate | Required evidence | Result |
| --- | --- | --- |
| G1 Repository baseline reproducible | Commit + clean/declared dirty state + tool versions | TBD |
| G2 Eight modules recognized | CLI/solution/frontend registry evidence | TBD |
| G3 Backend and frontend baseline | Build outputs | TBD |
| G4 Identity communication flows | Automated/runtime evidence | TBD |
| G5 Critical security closure | Security findings register | TBD |
| G6 Migration readiness | Clean + upgrade migration evidence | TBD |
| G7 Permission parity | Automated comparison/test | TBD |
| G8 Required provider readiness | Sandbox/smoke evidence or explicit nondependency | TBD |
| G9 Carryover backlog approved | Prioritized work packages | TBD |
| G10 No historical-plan re-execution | Agent plan references current carryover only | TBD |

## 21. Deliverables the Agent Must Produce

- As-Built repository inventory with exact paths.

- Historical requirement-to-artifact matrix.

- Build, test, migration, architecture, and locale command transcript.

- Communication deep audit.

- Integrations deep audit.

- Media deep audit.

- Identity extraction regression report.

- Entitlements fence report.

- Frontend ownership and permission parity report.

- Security and secrets findings.

- Database/provider migration matrix.

- Carryover backlog using the template in this document.

- Critical path recommendation into Revised Phase 2.

- Final closure report after fixes with before/after evidence.

## 22. Final As-Built Summary Template

| Area | Planned | Verified complete | Deviation accepted | Partial | Missing | Broken | Superseded | Deferred | P0/P1 carryovers |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Communication | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Integrations | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Media | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Identity Extraction | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Entitlements Boundary | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Frontend Restructure | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Permissions and Access | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Database and Migrations | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CLI and Tooling | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Docs and Localization | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| Quality and Operations | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |

### 22.1 Executive closure statement template

```text
Phase 1 remains administratively complete. The repository audit at commit <SHA> verified <N> requirements, accepted <N> implementation deviations, identified <N> partial items, <N> missing current requirements, <N> broken behaviors, and <N> superseded historical requirements. All P0 findings are <closed/open>. P1 carryovers are <closed/sequenced>. The foundation is <approved/not approved> to enter Revised Phase 2 under the conditions listed below.
```

## 23. Detailed Finding Register

| Finding ID | Area | Statement | Evidence | Severity | Status | Decision | Carryover ID | Owner |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| F-0001 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0002 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0003 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0004 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0005 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0006 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0007 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0008 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0009 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0010 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0011 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0012 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0013 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0014 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0015 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0016 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0017 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0018 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0019 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0020 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0021 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0022 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0023 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0024 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0025 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0026 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0027 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0028 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0029 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0030 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0031 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0032 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0033 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0034 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0035 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0036 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0037 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0038 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0039 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0040 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0041 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0042 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0043 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0044 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0045 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0046 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0047 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0048 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0049 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0050 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0051 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0052 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0053 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0054 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0055 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0056 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0057 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0058 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0059 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0060 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0061 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0062 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0063 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0064 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0065 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0066 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0067 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0068 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0069 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0070 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0071 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0072 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0073 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0074 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0075 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0076 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0077 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0078 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0079 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0080 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0081 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0082 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0083 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0084 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0085 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0086 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0087 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0088 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0089 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0090 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0091 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0092 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0093 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0094 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0095 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0096 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0097 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0098 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0099 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0100 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0101 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0102 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0103 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0104 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0105 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0106 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0107 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0108 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0109 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0110 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0111 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0112 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0113 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0114 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0115 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0116 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0117 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0118 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0119 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0120 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0121 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0122 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0123 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0124 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0125 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0126 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0127 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0128 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0129 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0130 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0131 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0132 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0133 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0134 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0135 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0136 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0137 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0138 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0139 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0140 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0141 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0142 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0143 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0144 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0145 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0146 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0147 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0148 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0149 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0150 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0151 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0152 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0153 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0154 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0155 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0156 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0157 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0158 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0159 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0160 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0161 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0162 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0163 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0164 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0165 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0166 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0167 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0168 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0169 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0170 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0171 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0172 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0173 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0174 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0175 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0176 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0177 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0178 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0179 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0180 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0181 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0182 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0183 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0184 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0185 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0186 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0187 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0188 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0189 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0190 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0191 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0192 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0193 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0194 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0195 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0196 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0197 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0198 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0199 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0200 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0201 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0202 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0203 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0204 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0205 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0206 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0207 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0208 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0209 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0210 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0211 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0212 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0213 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0214 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0215 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0216 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0217 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0218 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0219 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0220 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0221 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0222 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0223 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0224 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0225 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0226 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0227 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0228 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0229 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0230 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0231 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0232 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0233 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0234 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0235 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0236 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0237 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0238 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0239 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0240 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0241 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0242 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0243 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0244 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0245 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0246 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0247 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0248 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0249 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| F-0250 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |

## 24. Detailed Carryover Register

| Carryover ID | Title | Priority | Source findings | Dependencies | Release consumer | Status | Evidence target | Acceptance | Notes |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| CO-001 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-002 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-003 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-004 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-005 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-006 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-007 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-008 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-009 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-010 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-011 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-012 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-013 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-014 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-015 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-016 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-017 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-018 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-019 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-020 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-021 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-022 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-023 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-024 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-025 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-026 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-027 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-028 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-029 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-030 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-031 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-032 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-033 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-034 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-035 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-036 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-037 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-038 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-039 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-040 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-041 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-042 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-043 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-044 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-045 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-046 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-047 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-048 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-049 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-050 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-051 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-052 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-053 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-054 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-055 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-056 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-057 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-058 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-059 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-060 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-061 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-062 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-063 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-064 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-065 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-066 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-067 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-068 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-069 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-070 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-071 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-072 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-073 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-074 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-075 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-076 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-077 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-078 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-079 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-080 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-081 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-082 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-083 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-084 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-085 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-086 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-087 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-088 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-089 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-090 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-091 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-092 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-093 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-094 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-095 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-096 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-097 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-098 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-099 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-100 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-101 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-102 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-103 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-104 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-105 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-106 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-107 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-108 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-109 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-110 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-111 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-112 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-113 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-114 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-115 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-116 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-117 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-118 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-119 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-120 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-121 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-122 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-123 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-124 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-125 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-126 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-127 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-128 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-129 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-130 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-131 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-132 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-133 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-134 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-135 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-136 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-137 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-138 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-139 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-140 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-141 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-142 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-143 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-144 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-145 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-146 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-147 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-148 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-149 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |
| CO-150 | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD | TBD |

## 25. Command Evidence Log

| ID | Command | Environment | Exit/result | Artifact/log path | Interpretation |
| --- | --- | --- | --- | --- | --- |
| CMD-001 | TBD | TBD | TBD | TBD | TBD |
| CMD-002 | TBD | TBD | TBD | TBD | TBD |
| CMD-003 | TBD | TBD | TBD | TBD | TBD |
| CMD-004 | TBD | TBD | TBD | TBD | TBD |
| CMD-005 | TBD | TBD | TBD | TBD | TBD |
| CMD-006 | TBD | TBD | TBD | TBD | TBD |
| CMD-007 | TBD | TBD | TBD | TBD | TBD |
| CMD-008 | TBD | TBD | TBD | TBD | TBD |
| CMD-009 | TBD | TBD | TBD | TBD | TBD |
| CMD-010 | TBD | TBD | TBD | TBD | TBD |
| CMD-011 | TBD | TBD | TBD | TBD | TBD |
| CMD-012 | TBD | TBD | TBD | TBD | TBD |
| CMD-013 | TBD | TBD | TBD | TBD | TBD |
| CMD-014 | TBD | TBD | TBD | TBD | TBD |
| CMD-015 | TBD | TBD | TBD | TBD | TBD |
| CMD-016 | TBD | TBD | TBD | TBD | TBD |
| CMD-017 | TBD | TBD | TBD | TBD | TBD |
| CMD-018 | TBD | TBD | TBD | TBD | TBD |
| CMD-019 | TBD | TBD | TBD | TBD | TBD |
| CMD-020 | TBD | TBD | TBD | TBD | TBD |
| CMD-021 | TBD | TBD | TBD | TBD | TBD |
| CMD-022 | TBD | TBD | TBD | TBD | TBD |
| CMD-023 | TBD | TBD | TBD | TBD | TBD |
| CMD-024 | TBD | TBD | TBD | TBD | TBD |
| CMD-025 | TBD | TBD | TBD | TBD | TBD |
| CMD-026 | TBD | TBD | TBD | TBD | TBD |
| CMD-027 | TBD | TBD | TBD | TBD | TBD |
| CMD-028 | TBD | TBD | TBD | TBD | TBD |
| CMD-029 | TBD | TBD | TBD | TBD | TBD |
| CMD-030 | TBD | TBD | TBD | TBD | TBD |
| CMD-031 | TBD | TBD | TBD | TBD | TBD |
| CMD-032 | TBD | TBD | TBD | TBD | TBD |
| CMD-033 | TBD | TBD | TBD | TBD | TBD |
| CMD-034 | TBD | TBD | TBD | TBD | TBD |
| CMD-035 | TBD | TBD | TBD | TBD | TBD |
| CMD-036 | TBD | TBD | TBD | TBD | TBD |
| CMD-037 | TBD | TBD | TBD | TBD | TBD |
| CMD-038 | TBD | TBD | TBD | TBD | TBD |
| CMD-039 | TBD | TBD | TBD | TBD | TBD |
| CMD-040 | TBD | TBD | TBD | TBD | TBD |
| CMD-041 | TBD | TBD | TBD | TBD | TBD |
| CMD-042 | TBD | TBD | TBD | TBD | TBD |
| CMD-043 | TBD | TBD | TBD | TBD | TBD |
| CMD-044 | TBD | TBD | TBD | TBD | TBD |
| CMD-045 | TBD | TBD | TBD | TBD | TBD |
| CMD-046 | TBD | TBD | TBD | TBD | TBD |
| CMD-047 | TBD | TBD | TBD | TBD | TBD |
| CMD-048 | TBD | TBD | TBD | TBD | TBD |
| CMD-049 | TBD | TBD | TBD | TBD | TBD |
| CMD-050 | TBD | TBD | TBD | TBD | TBD |
| CMD-051 | TBD | TBD | TBD | TBD | TBD |
| CMD-052 | TBD | TBD | TBD | TBD | TBD |
| CMD-053 | TBD | TBD | TBD | TBD | TBD |
| CMD-054 | TBD | TBD | TBD | TBD | TBD |
| CMD-055 | TBD | TBD | TBD | TBD | TBD |
| CMD-056 | TBD | TBD | TBD | TBD | TBD |
| CMD-057 | TBD | TBD | TBD | TBD | TBD |
| CMD-058 | TBD | TBD | TBD | TBD | TBD |
| CMD-059 | TBD | TBD | TBD | TBD | TBD |
| CMD-060 | TBD | TBD | TBD | TBD | TBD |
| CMD-061 | TBD | TBD | TBD | TBD | TBD |
| CMD-062 | TBD | TBD | TBD | TBD | TBD |
| CMD-063 | TBD | TBD | TBD | TBD | TBD |
| CMD-064 | TBD | TBD | TBD | TBD | TBD |
| CMD-065 | TBD | TBD | TBD | TBD | TBD |
| CMD-066 | TBD | TBD | TBD | TBD | TBD |
| CMD-067 | TBD | TBD | TBD | TBD | TBD |
| CMD-068 | TBD | TBD | TBD | TBD | TBD |
| CMD-069 | TBD | TBD | TBD | TBD | TBD |
| CMD-070 | TBD | TBD | TBD | TBD | TBD |
| CMD-071 | TBD | TBD | TBD | TBD | TBD |
| CMD-072 | TBD | TBD | TBD | TBD | TBD |
| CMD-073 | TBD | TBD | TBD | TBD | TBD |
| CMD-074 | TBD | TBD | TBD | TBD | TBD |
| CMD-075 | TBD | TBD | TBD | TBD | TBD |
| CMD-076 | TBD | TBD | TBD | TBD | TBD |
| CMD-077 | TBD | TBD | TBD | TBD | TBD |
| CMD-078 | TBD | TBD | TBD | TBD | TBD |
| CMD-079 | TBD | TBD | TBD | TBD | TBD |
| CMD-080 | TBD | TBD | TBD | TBD | TBD |
| CMD-081 | TBD | TBD | TBD | TBD | TBD |
| CMD-082 | TBD | TBD | TBD | TBD | TBD |
| CMD-083 | TBD | TBD | TBD | TBD | TBD |
| CMD-084 | TBD | TBD | TBD | TBD | TBD |
| CMD-085 | TBD | TBD | TBD | TBD | TBD |
| CMD-086 | TBD | TBD | TBD | TBD | TBD |
| CMD-087 | TBD | TBD | TBD | TBD | TBD |
| CMD-088 | TBD | TBD | TBD | TBD | TBD |
| CMD-089 | TBD | TBD | TBD | TBD | TBD |
| CMD-090 | TBD | TBD | TBD | TBD | TBD |
| CMD-091 | TBD | TBD | TBD | TBD | TBD |
| CMD-092 | TBD | TBD | TBD | TBD | TBD |
| CMD-093 | TBD | TBD | TBD | TBD | TBD |
| CMD-094 | TBD | TBD | TBD | TBD | TBD |
| CMD-095 | TBD | TBD | TBD | TBD | TBD |
| CMD-096 | TBD | TBD | TBD | TBD | TBD |
| CMD-097 | TBD | TBD | TBD | TBD | TBD |
| CMD-098 | TBD | TBD | TBD | TBD | TBD |
| CMD-099 | TBD | TBD | TBD | TBD | TBD |
| CMD-100 | TBD | TBD | TBD | TBD | TBD |

## 26. Architecture Decision Deviations

| Deviation ID | Historical expectation | Actual implementation | Current authority | Accept/change | Rationale | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| DEV-001 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-002 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-003 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-004 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-005 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-006 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-007 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-008 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-009 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-010 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-011 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-012 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-013 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-014 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-015 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-016 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-017 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-018 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-019 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-020 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-021 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-022 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-023 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-024 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-025 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-026 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-027 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-028 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-029 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-030 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-031 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-032 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-033 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-034 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-035 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-036 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-037 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-038 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-039 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-040 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-041 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-042 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-043 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-044 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-045 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-046 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-047 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-048 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-049 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-050 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-051 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-052 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-053 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-054 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-055 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-056 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-057 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-058 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-059 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-060 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-061 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-062 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-063 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-064 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-065 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-066 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-067 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-068 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-069 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-070 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-071 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-072 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-073 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-074 | TBD | TBD | TBD | TBD | TBD | TBD |
| DEV-075 | TBD | TBD | TBD | TBD | TBD | TBD |

## 27. Phase 1 Closure Definition of Done

- [ ] **DOD-01:** Actual repository commit and environment are recorded.

- [ ] **DOD-02:** All eight known modules are inventoried across backend, frontend, migrations, tests, docs, and CLI.

- [ ] **DOD-03:** Every historical Phase 1 requirement is mapped to evidence and classified.

- [ ] **DOD-04:** Communication extraction from Identity is proven by dependency and regression evidence.

- [ ] **DOD-05:** Integrations and Media ownership boundaries are proven.

- [ ] **DOD-06:** No P0 security, tenant-isolation, auth, secret, or data-corruption finding remains open.

- [ ] **DOD-07:** P1 items required by the first Release 1 slices are closed or placed immediately before their consumers.

- [ ] **DOD-08:** Permission and route parity is verified.

- [ ] **DOD-09:** Clean-install and upgrade migrations are verified for the selected pilot database provider.

- [ ] **DOD-10:** Builds and required test suites pass or every exception is explicitly approved with evidence.

- [ ] **DOD-11:** Historical superseded requirements are clearly marked so agents do not implement them.

- [ ] **DOD-12:** Carryover work packages have binary acceptance criteria and verification commands.

- [ ] **DOD-13:** Revised Phase 2 consumes the carryover list rather than copying the historical Phase 1 plan.

## 28. Supersession Notice

This report supersedes the historical Phase 1 plan as the authority for any remaining Foundation Refactor work. The historical plan remains useful only to understand original intent. After the repository audit is completed, the populated evidence registers and approved carryover packages in this report govern all Foundation Closure work.

This report does not supersede the SCRIPE Ultimate Master Blueprint, the Release 1 Master Execution Blueprint, or the specialized Facility, Academy, and Football Intelligence blueprints. Where historical Phase 1 wording conflicts with those current documents, the current architecture and release authorities prevail.

## 29. Next Document in the Execution Chain

After this report, the next required file is the **SCRIPE Revised Phase 2 — Sports Operations Business & Product Kernel Super Plan**. It will consume the verified carryover backlog, replace the old five-module-only Business Kernel plan, and organize execution into foundation closure, operating model, resource commerce, multi-sport academy, football intelligence, and pilot-hardening waves.

