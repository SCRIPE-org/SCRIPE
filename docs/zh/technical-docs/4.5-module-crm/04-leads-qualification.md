# 潜客线索捕获、资质审查与双向转化

多渠道线索接收、防重查重机制、资质核验门禁与双重转化路径（租户开通 vs 商业交易）。

线索代表来源于在线表单、营销活动或主动拓展的早期商务意向。

## 接入校验、智能查重与日配额管控

自动执行租户空间冲突检测、公司与邮箱完全匹配查重，并强制施行每日 1,000 条线索配额门禁。

| Validation Rule | Inspection Logic | Enforcement & Outcome |
| --- | --- | --- |
| Workspace Collision | Normalizes company name to slug and queries existing tenants | Rejects with 'workspace_exists' conflict if duplicate found |
| Email & Company Deduplication | Checks active leads (non-Closed) with exact email and company match | Rejects duplicate submission with 'duplicate_lead' |
| ABM Colleague Linking | Company match found but submitting email is distinct | Preserves lead and links ParentLeadId for Enterprise ABM tracking |
| Daily Ingestion Cap | Counts total leads created by tenant or public IP today | Rejects submission when exceeding 1,000 leads/day ('daily_cap_exceeded') |

## 线索生命周期与状态机

线索经历明确的状态流转：新建 (New)、跟进中 (Working)、合格 (Qualified)、已转化 (Converted) 或淘汰 (Disqualified)。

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

## 双向转化路径：租户开通事务 vs CRM 商机转化

合格线索可经由两条通道转化：通道 A 触发 TenantProvisioner 事务开通系统租户；通道 B 转化为活跃的 CRM 交易和关联客户。

<!-- src/Modules/CRM/CRM.Application/Leads/Commands/ConvertLeadToOpportunityCommandHandler.cs -->
```csharp
// Pathway B: Commercial Deal Conversion
public async Task<Result<ConvertLeadToOpportunityResult>> Handle(
    ConvertLeadToOpportunityCommand request,
    CancellationToken ct)
{
    var lead = await _leadRepo.GetByIdAsync(request.LeadId, ct);
    if (lead == null || lead.Status == LeadStatus.Converted)
        return Result.Fail("lead_invalid_or_already_converted");

    // 1. Resolve or create Commercial Account in CRM
    var accountId = request.AccountId ?? await ResolveOrCreateAccountAsync(lead, ct);

    // 2. Instantiate new Opportunity with PD-1 validated PartyId
    var opportunity = new CrmOpportunity
    {
        Id = Guid.NewGuid(),
        TenantId = lead.TenantId,
        Title = request.DealTitle ?? $"Deal: {lead.CompanyName ?? lead.ContactName}",
        LeadId = lead.Id,
        AccountId = accountId,
        PartyId = lead.VerifiedPartyId,
        EstimatedAmount = lead.EstimatedValue ?? 0,
        CurrencyCode = lead.Currency ?? "SAR",
        PipelineId = defaultPipeline.Id,
        StageId = initialStage.Id,
        StageKey = initialStage.Key,
        OwnerUserId = request.OwnerUserId ?? lead.OwnerUserId,
        Status = OpportunityStatus.Open
    };

    // 3. Mark Lead Converted
    lead.Status = LeadStatus.Converted;
    lead.ConvertedOpportunityId = opportunity.Id;

    await _unitOfWork.SaveChangesAsync(ct);
    return Result.Ok(new ConvertLeadToOpportunityResult(opportunity.Id, accountId));
}
```

## 线索 REST 端点与接入接口

包含面向公网免认证的商务垂询端点及受 PBAC 权限保护的管理员线索处理路由。

| Method | Endpoint Route | Required Permission | Description |
| --- | --- | --- | --- |
| POST | /api/v1/crm/leads | [crm.leads.create] | Admin or sales-rep creation of an inbound commercial prospect lead |
| GET | /api/v1/crm/leads | [crm.leads.read] | List leads with pagination, status filters, and assigned owner scope under D4/B |
| GET | /api/v1/crm/leads/{id} | [crm.leads.read] | Get full lead dossier including discovery notes, team size, and interest metadata |
| PUT | /api/v1/crm/leads/{id}/qualify | [crm.leads.qualify] | Transition lead state to Qualified with captured qualification notes and party verification |
| POST | /api/v1/crm/leads/{id}/convert-opportunity | [crm.leads.convert] | Convert qualified lead into an active CRM Opportunity and linked Commercial Account |
| POST | /api/v1/crm/leads/{id}/convert-tenant | [crm.leads.convert] | Execute atomic TenantProvisioner saga creating operational tenant, admin role, and edition |

---

## See Also

- [商业 CRM 与收入增长引擎](../../technical-docs/4.5-module-crm)
- [商机生命周期流转与看板效能](../../technical-docs/4.5-module-crm)
- [商业客户 360](../../technical-docs/4.5-module-crm)
- [多租户 (Multi-Tenancy)](../../technical-docs/03-module-identity)

