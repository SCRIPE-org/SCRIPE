# تقارير الامتثال

إنشاء تقارير امتثال غير متزامنة جاهزة للتدقيق (نظرة عامة على GDPR، ملخص DSR، تدقيق الموافقة، تحليل الاحتفاظ، تصدير جرد البيانات).

تقارير الامتثال هي مستندات تُنشأ بشكل غير متزامن وتوفر ملخصات جاهزة للتدقيق لوضع الامتثال لديك. تُنشأ التقارير في الخلفية وتُخزَّن للتنزيل عند الجاهزية.

> [!TIP]
> **تقارير الامتثال الجاهزة للتدقيق**
> 
> توليد تقارير قابلة للتحقق المشفر تغطي تلبية طلبات DSR، وسجلات الموافقة، وتدقيق الاحتفاظ، ووثائق RoPA.

## عملية توليد التقارير

خط تجميع تقارير يعمل في الخلفية يجمع البيانات من كافة أنظمة الامتثال الفرعية في صيغ تصدير قياسية.

| نوع التقرير | النطاق والوصف | الجمهور المستهدف |
| --- | --- | --- |
| GDPR Overview | لقطة تدقيق شاملة تغطي الموافقات وحجم طلبات أصحاب البيانات وسجل الحصر. | مسؤولو حماية البيانات، الهيئات الرقابية، فرق التدقيق الخارجي. |
| DSR Summary | تحليل إحصائي لطلبات أصحاب البيانات المقدمة والمكتملة والمتأخرة. | مديرو امتثال الخصوصية، المستشارون القانونيون، قادة تجربة العملاء. |
| Consent Audit | سجل زمني مفصل لأحداث الموافقة وأغراض المعالجة وإلغاء الموافقات. | جهات تنظيم الخصوصية، لجان المراجعة الداخلية، ضباط الأمن السيبراني. |
| Retention Log | مسار تدقيق إنفاذ السياسات موضحاً السجلات المتلفة وعمليات التعمية والتواريخ. | مديرو الأنظمة، مدققو قواعد البيانات، مسؤولو معالجة البيانات. |
| Data Inventory | سجلات أنشطة المعالجة بموجب المادة 30 لفهرسة كافة البيانات الشخصية. | الهيئات الإشرافية، مسؤولو الامتثال المؤسسي، محللو المخاطر. |

## الإنشاء غير المتزامن

تُنشأ التقارير بشكل غير متزامن لتجنب حجب طلبات HTTP لمجموعات البيانات الكبيرة. عند طلب تقرير، ينشئ النظام فوراً سجل ComplianceReport بقيمة IsReady=false ويضع مهمة الإنشاء في قائمة الانتظار. تحقق من قائمة التقارير لمراقبة متى تصبح IsReady صحيحة.

> [!NOTE]
> **صيغ التصدير المدعومة**
> 
> تصدير أدلة التدقيق بصيغ JSON وCSV وPDF وحزم الأرشيف الموقعة رقميًا لتقديمها للسلطات التنظيمية.

```mermaid
graph LR
    queue(["إدراج في قائمة الانتظار"])
    job{{"تنفيذ المهمة"}}
    ready(["التقرير جاهز"])
    download(["تنزيل آمن"])
    queue --> job
    job --> ready
    ready --> download
```

## أمر إنشاء تقارير الامتثال

إرسال مهام تجميع التقارير بنطاقات تواريخ مخصصة، وفلاتر للملفات التنظيمية، ومواصفات دقيقة لصيغة الإخراج.

<!-- GenerateReportCommand.cs -->
```csharp
public class GenerateReportCommandHandler : ICommandHandler<GenerateReportCommand, Guid>
{
    public async Task<Result<Guid>> Handle(GenerateReportCommand request, CancellationToken ct)
    {
        // 1. Create pending report record
        var report = new ComplianceReport
        {
            TenantId = _tenantContext.TenantId,
            ReportType = request.ReportType,
            Title = $"Compliance Report - {request.ReportType}",
            Status = ReportStatus.Pending
        };
        
        await _repository.AddAsync(report, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 2. Queue background job
        BackgroundJob.Enqueue<IReportGeneratorJob>(x => x.GenerateAsync(report.Id, ct));
        
        return Result<Guid>.Success(report.Id);
    }
}
```

## نقاط نهاية API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` | إدراج مهمة توليد تقرير تدقيق امتثال غير متزامنة في قائمة الانتظار. | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | عرض جميع تقارير الامتثال المنشأة ومهام التصدير المعلقة. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | استرجاع البيانات الوصفية وحالة التنفيذ وصلاحية التنزيل لتقرير معين. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | تنزيل أرشيف تقرير الامتثال المنشأ بشكل آمن ومشفر. | AdminOnly | `compliance_reports.view` |

---

## See Also

- [وحدة الامتثال](../../technical-docs/18-module-compliance)

