# How does SCRIPE compose bound-grant authorization across modules and RLS? {#enterprise-bound-grant-authorization}

SCRIPE composes permissions, tenant boundaries, record scopes, and resource restrictions as indivisible tuples via `BoundGrantEvaluator`, backed by coarse database RLS and explicit workflow governance.

- Grant evaluation keeps `TenantA/tenant_all` bound to Tenant A so combining with `TenantB/own` never widens access across tenants.[](source:bound_grant)
- `CRM` defaults to private organization-wide ownership (`Own`) while per-action roles, `OrganizationCore` teams, `Hrms` reporting trees, and `CrmPipelineAccess` ACLs control visibility.[](source:crm_vis)
- Stage transitions evaluate `pipe_role` approval gates, commercial quote limits, and exit fields, while lead triage offers 1-click claim and cross-owner reassignment requires an audit reason.[](source:wf_engine)
- `scripe_app` runtime database roles execute under 3-DB native row-level security (`StrictTenant`, `HybridStrict`, `CrossTenantIdentity`) with fail-closed `DataScopeService` defaults.[](source:rls_registry)

@answer scope="Bound-Grant AuthZ · OrgCore Teams · CRM · RLS"
@meta locale=en style=editorial quality_profile=showcase
@source bound_grant title="Indivisible Bound Grant Evaluator & Models" path=SCRIPE-Backend/src/Core/Core.Application/Authorization/BoundGrantEvaluator.cs
@source scope_svc title="Fail-Closed DataScopeService" path=SCRIPE-Backend/src/Core/Core.Infrastructure/Services/DataScopeService.cs
@source team_reader title="OrganizationCore Team Membership Entity" path=SCRIPE-Backend/src/Modules/OrganizationCore/OrganizationCore.Domain/Entities/TeamMembership.cs
@source crm_vis title="CRM Record Visibility Policy" path=SCRIPE-Backend/src/Modules/CRM/CRM.Infrastructure/Authorization/CrmRecordVisibilityPolicyExtensions.cs
@source wf_engine title="CRM Universal Workflow Transition Context" path=SCRIPE-Backend/src/Modules/CRM/CRM.Application/Commands/Opportunities/MoveOpportunityStageCommandHandler.ContextBuilder.cs
@source rls_registry title="Core Multi-DB RLS Policy Registry" path=SCRIPE-Backend/src/Core/Core.Infrastructure/RowLevelSecurity/RlsPolicyRegistry.cs
@source fe_scope title="AccessScopeBadge & Workspace Scope Bar" path=SCRIPE-Frontend/src/core/components/authorization/AccessScopeBadge.tsx

## How do authorization requests flow from UI to database isolation? {#bound-grant-topology}

@architecture id=authz-layer-arch title="End-to-End Bound-Grant Authorization Architecture"
| fe_ui | Next.js CRM & OrgCore UI | frontend | source:fe_scope |
| pdp_eval | BoundGrantEvaluator | security | source:bound_grant |
| org_team | OrganizationCore Teams & HRMS | backend | source:team_reader |
| crm_policy | CrmRecordVisibilityPolicy | backend | source:crm_vis |
| rls_db | 3-DB Coarse Native RLS | database | source:rls_registry |
| fe_ui > pdp_eval | Bearer + X-Tenant-Id + ViewMode |
| pdp_eval > crm_policy | Filtered BoundGrants | security |
| pdp_eval > org_team | Team & Reporting Lookup | dashed |
| crm_policy > rls_db | Transaction-Local Tenant Context | emphasis |

@steps id=authz-flow-steps
| st_ui | Next.js CRM & OrgCore UI | `AccessScopeBadge` shows the server-computed security ceiling while `CrmWorkspaceScopeBar` narrows views without widening grants. | authz-layer-arch | fe_ui |
| st_pdp | BoundGrantEvaluator | Evaluates each grant tuple against tenant context, action permission, delegation ceiling, and token ceiling before composing predicates. | authz-layer-arch | pdp_eval |
| st_org | OrganizationCore Teams & HRMS | Resolves active `TeamMembership` records via `ITeamMembershipReader` and reporting trees via `IStaffReader`. | authz-layer-arch | org_team |
| st_crm | CrmRecordVisibilityPolicy | Combines `Own`, `Team`, `ManagedTeams`, `DirectReports`, `ReportingTree`, `Branch`, `Department`, and `TenantAll` with `CrmPipelineAccess` ACLs. | authz-layer-arch | crm_policy |
| st_rls | 3-DB Coarse Native RLS | Stamps `app.*` transaction-local session context on PostgreSQL, `SESSION_CONTEXT` on SQL Server, and Oracle VPD context per request. | authz-layer-arch | rls_db |

## How do lead claiming and cross-owner takeover governance work? {#claim-takeover-seq}

@sequence id=crm-custody-seq title="Unassigned Lead Claim and Cross-Owner Audit Sequence"
| actor rep | Sales Operator | external | source:fe_scope |
| actor ui | CRM Workspace UI | frontend | source:fe_scope |
| actor api | CRM API & PDP | backend | source:crm_vis |
| actor db | PostgreSQL RLS Store | database | source:rls_registry |
| rep | ui | Click Claim on unassigned lead |
| ui | api | POST /v1/crm/leads/{id}/claim | emphasis |
| api | db | Verify TenantId and null OwnerUserId | security |
| db | rep | Lead assigned to operator custody | return |
| rep | ui | Bulk reassign owned opportunities |
| ui | api | PUT owner with >=5-char assignmentReason | security |
| api | db | Persist OwnerUserId + immutable audit entry | return |

@callout level=note title="Owner Custody vs Immutable Audit Provenance"
Mutable commercial custody (`OwnerUserId`, `OwnerTeamId`) stays strictly separate from `AuditableEntity.CreatedBy` across leads, opportunities, and transfers so reassigning a record never grants the former creator stealth access (`ADR-045`).[](source:crm_vis)

## How did Bound-Grant composition resolve prior D4/B gaps? {#authz-before-after}

| Capability Axis | Prior State | Bound-Grant Architecture (`ADR-044..046`) |
| --- | --- | --- |
| Scope Composition | Scalar ranking leaked scope across tenants {bad:Escalation risk} | Indivisible 8-axis tuple per grant {good:Tenant-bound} |
| Pipeline & Stage Control | Client-side hints without ACL queue {caution:Incomplete} | `CrmPipelineAccess` + `pipe_role` approvals {good:Enforced} |
| DataScope Fallback | `NormalizeScope` risked broad fallback {bad:Fail-open} | Defaults fail-closed to `Own` {good:Fail-closed} |
| Custody Takeover | Silent owner overwrite {caution:Un-audited} | Danger alert + min 5-char reason {good:Audited} |

@facts id=authz-facts
| Architecture Decisions | `ADR-033` superseded; `ADR-044`, `ADR-045`, `ADR-046` active |
| Database Coverage | `22` multi-provider DbContexts under SQL Server, PostgreSQL, Oracle RLS |
| Organization Entities | `TeamMembership` (`StrictTenant`) + `OrganizationCore` hierarchy (`11` entities) |
| CRM Workspace Gates | Private `Own` OWD, `CrmPipelineAccess` ACLs, `crm.leads.triage_unassigned` claim |

- [ ] Run `scripe build backend` before `scripe db diff --all-providers` so EF Core validates freshly compiled assemblies.
- [ ] Verify every restricted pipeline lists explicit principals in `CrmPipelineAccess` rather than relying on `TenantAll`.
- [ ] Review `/organization/teams` and `/roles` assignments so `TeamMembership` and `RecordScope` ceilings stay aligned.
