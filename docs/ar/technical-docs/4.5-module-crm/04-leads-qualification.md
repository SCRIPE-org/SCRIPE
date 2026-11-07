# التقاط العملاء المحتملين وتأهيلهم والتحويل المزدوج

التقاط العملاء عبر قنوات متعددة، والتحقق من التكرار، وبوابات التأهيل، ومسارات التحويل المزدوجة (إنشاء المستأجر مقابل الصفقة التجارية).

يمثل العملاء المحتملون قمة قمع المبيعات الواردين من استمارات التسجيل أو الحملات التسويقية أو الإحالات. يفرض محرك العملاء المحتملين منع التكرار الصارم، وربط الزملاء وفق تسويق الحسابات (ABM)، وبوابات التأهيل، ومساري تحويل مميزين.

## التحقق من المدخلات ومنع التكرار وحدود الاستقبال اليومية

تخضع كل عملية تسجيل واردة لثلاثة فحوصات آلية: الكشف عن تعارض مساحة العمل، ومنع تكرار البريد والشركة، وتطبيق حد الاستقبال اليومي (1,000 عميل محتمل يومياً).

| Validation Rule | Inspection Logic | Enforcement & Outcome |
| --- | --- | --- |
| Workspace Collision | Normalizes company name to slug and queries existing tenants | Rejects with 'workspace_exists' conflict if duplicate found |
| Email & Company Deduplication | Checks active leads (non-Closed) with exact email and company match | Rejects duplicate submission with 'duplicate_lead' |
| ABM Colleague Linking | Company match found but submitting email is distinct | Preserves lead and links ParentLeadId for Enterprise ABM tracking |
| Daily Ingestion Cap | Counts total leads created by tenant or public IP today | Rejects submission when exceeding 1,000 leads/day ('daily_cap_exceeded') |

## دورة حياة العميل المحتمل وآلة حالات التأهيل

يتنقل العملاء المحتملون عبر حالات محددة: جديد، قيد المتابعة، مؤهل، محول، أو غير مؤهل. تتطلب الانتقالات ملاحظات تأهيل موثقة وتبريراً للقرار والتحقق من الطرف.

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

## مسارات التحويل المزدوجة وإنشاء الصفقات القابل للتكوين

يمكن تحويل العملاء المؤهلين عبر مسارين: المسار (أ) يشغل معالجة إنشاء المستأجر الآلية بالكامل؛ والمسار (ب) يحول العميل إلى صفقة تجارية مع إمكانية تكوين الإنشاء التلقائي أو اليدوي وقفل التراجع الصارم.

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

## نقاط نهاية العملاء المحتملين واستقبال الاستمارات العامة

تشمل نقاط نهاية استقبال الاستمارات العامة غير المصادق عليها، ونقاط النهاية الإدارية المصادق عليها.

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

- [إدارة علاقات العملاء والصفقات التجارية ومحرك الإيرادات](../../technical-docs/4.5-module-crm)
- [دورة حياة الصفقات وسرعة لوحة كانبان](../../technical-docs/4.5-module-crm)
- [الحسابات التجارية 360](../../technical-docs/4.5-module-crm)
- [سياق جهات الاتصال وأصحاب المصلحة](../../technical-docs/4.5-module-crm)

