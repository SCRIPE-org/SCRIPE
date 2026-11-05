# 线索获取、资格确认与双轨转化

多渠道潜客采集、智能去重门禁与灵活的双向转化通道。

线索代表销售漏斗顶层的潜在客户，源自公开注册表单、营销活动或直销拜访。

## 录入验证、去重规则与每日限额

自动执行企业空间命名冲突检查、邮箱及公司精确去重，并严格遵循每日 1,000 条线索配额。

| Validation Rule | Inspection Logic | Enforcement & Outcome |
| --- | --- | --- |
| Workspace Collision | Normalizes company name to slug and queries existing tenants | Rejects with 'workspace_exists' conflict if duplicate found |
| Email & Company Deduplication | Checks active leads (non-Closed) with exact email and company match | Rejects duplicate submission with 'duplicate_lead' |
| ABM Colleague Linking | Company match found but submitting email is distinct | Preserves lead and links ParentLeadId for Enterprise ABM tracking |
| Daily Ingestion Cap | Counts total leads created by tenant or public IP today | Rejects submission when exceeding 1,000 leads/day ('daily_cap_exceeded') |

## 线索生命周期与状态机

确定性状态演进：新建、跟进中、已确认、已转化或已作废。

```mermaid
graph TD
    new["New"]
    %% new: Inbound submission captured from web form or manual entry
    working["Working"]
    %% working: Assigned sales rep initiates contact and discovery outreach
    qualified["Qualified"]
    %% qualified: BANT criteria confirmed; ready for commercial conversion
    converted["Converted"]
    %% converted: Transformed into active Opportunity or provisioned Tenant
    disqualified["Disqualified"]
    %% disqualified: Closed due to budget, fit mismatch, or lack of response
    new -->|"assign & contact"| working
    working -->|"BANT validation"| qualified
    qualified -->|"execute conversion"| converted
    new -->|"spam / invalid"| disqualified
    working -->|"no fit / lost"| disqualified
```

## 双轨转化路径与可配置商机创建

确认合格的线索可转化为新租户或商业商机。商机生成支持自动或手动配置，并具备防回退安全锁定。

| Conversion Policy | Configuration Mode | System Behavior |
| --- | --- | --- |
| Configurable Deal Creation | Tenant Setting (Auto vs Manual) | Converting a lead marks status as Converted. Opportunity generation can be automatic or initiated manually by the sales rep. |
| Rollback Lock Protection | Pipeline Governance Rule | Converted leads are locked from accidental regression unless explicitly authorized by a Commercial Manager grant. |
| Tenant Provisioning Saga | SaaS Self-Serve Pathway | Triggers the atomic TenantProvisioner saga to instantiate an operational tenant workspace, admin user, and edition plan. |

<!-- src/Modules/CRM/CRM.Application/Leads/Commands/ConvertLeadToOpportunityCommandHandler.cs -->
```csharp
// Lead to Opportunity Conversion with PartyKernel Linkage
public async Task<Result<Guid>> Handle(ConvertLeadToOpportunityCommand request, CancellationToken ct)
{
    var lead = await _db.Leads.FirstOrDefaultAsync(l => l.Id == request.LeadId, ct);
    if (lead == null) return Result.Fail("lead_not_found");
    if (lead.Status == LeadStatus.Converted) return Result.Fail("lead_already_converted");

    // 1. Resolve or establish Party identity
    var partyId = await _partyContract.EnsurePartyAsync(lead.CompanyName, lead.Email, ct);

    // 2. Instantiate commercial opportunity
    var opp = new CrmOpportunity
    {
        Id = Guid.NewGuid(),
        TenantId = lead.TenantId,
        LeadId = lead.Id,
        PartyId = partyId,
        Title = $"Deal -- {lead.CompanyName}",
        EstimatedAmount = request.EstimatedAmount ?? 0m,
        CurrencyCode = request.CurrencyCode ?? "SAR",
        StageKey = "discovery"
    };

    lead.Status = LeadStatus.Converted;
    lead.ConvertedAtUtc = DateTime.UtcNow;

    _db.Opportunities.Add(opp);
    await _db.SaveChangesAsync(ct);
    return Result.Ok(opp.Id);
}
```

## 线索 REST 端点与表单采集

涵盖公开无需认证的联系表单端点与受权限保护的管理端点。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| GET | /api/v1/crm/leads | [crm.leads.read] | List leads with status filter, ABM hierarchy, and contact metadata |
| POST | /api/v1/crm/leads | [crm.leads.create] | Create inbound lead via sales rep entry or CRM API |
| POST | /api/v1/crm/leads/{id}/qualify | [crm.leads.qualify] | Advance lead to Qualified stage with qualification notes |
| POST | /api/v1/crm/leads/{id}/convert/opportunity | [crm.leads.convert] | Convert qualified lead into commercial opportunity |
| POST | /api/v1/crm/leads/{id}/convert/tenant | [crm.leads.convert] | Convert qualified lead into fully provisioned SCRIPE tenant |
| POST | /api/v1/crm/leads/{id}/disqualify | [crm.leads.qualify] | Disqualify lead with structured reason code |

---

## See Also

- [商业 CRM 与收入引擎](../../technical-docs/4.5-module-crm)
- [商机生命周期与看板流转](../../technical-docs/4.5-module-crm)
- [企业客户 360](../../technical-docs/4.5-module-crm)
- [联系人上下文与利益相关方](../../technical-docs/4.5-module-crm)

