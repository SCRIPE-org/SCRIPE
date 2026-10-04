# Отчеты о соответствии

Асинхронная генерация готовых к аудиту отчетов (обзор GDPR, сводка DSR, аудит согласия, анализ хранения, экспорт инвентаризации).

Отчеты о соответствии — это асинхронно создаваемые документы, которые предоставляют сводки о вашем состоянии соответствия. Отчеты генерируются в фоновом режиме и сохраняются для скачивания.

> [!TIP]
> **Комплаенс-Отчеты для Аудита**
> 
> Формирование отчетов с юридически значимым подтверждением обработки DSR, истории согласий и протоколов очистки данных.

## Процесс Подготовки Отчетов

Фоновый конвейер сбора доказательств из всех подсистем комплаенса в стандартизированные форматы экспорта.

| Тип Отчета | Область и Описание | Целевая Аудитория |
| --- | --- | --- |
| GDPR Overview | Комплексный снимок соответствия: согласия, объем DSR-запросов и статус реестра данных. | Офицеры по защите данных (DPO), регуляторы, внешние аудиторские группы. |
| DSR Summary | Статистика по поступившим, выполненным и просроченным запросам субъектов данных. | Служба комплаенс, юридический департамент, руководство клиентского сервиса. |
| Consent Audit | Подробный хронологический журнал предоставления и отзыва согласий пользователей. | Надзорные органы по защите прав субъектов, комитеты внутреннего аудита. |
| Retention Log | Аудиторский след соблюдения сроков хранения с деталями удалений и обезличивания. | Системные администраторы, аудиторы баз данных, контролеры данных. |
| Data Inventory | Реестр действий по обработке (статья 30 GDPR) всех сопоставленных данных. | Надзорные органы, корпоративные юристы, аналитики рисков. |

## Асинхронная генерация

Отчеты генерируются асинхронно, чтобы не блокировать HTTP-запросы для больших наборов данных. Система создает запись ComplianceReport с IsReady=false и ставит задание в очередь. Опрашивайте список отчетов, чтобы узнать готовность.

> [!NOTE]
> **Поддерживаемые Форматы Файлов**
> 
> Выгрузка материалов в форматах JSON, CSV, PDF и в виде подписанных архивных пакетов.

```mermaid
graph LR
    queue(["В Очереди"])
    job{{"Выполнение Задачи"}}
    ready(["Отчет Готов"])
    download(["Безопасное Скачивание"])
    queue --> job
    job --> ready
    ready --> download
```

## Команда Формирования Отчета

Запуск задач комплаенс-отчетности с указанием временных рамок, нормативных фильтров и выходных параметров.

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

## API Endpoint

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` | Постановка в очередь асинхронной задачи генерации комплаенс-отчета. | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | Список всех созданных отчетов о соответствии и задач на экспорт. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | Получение метаданных, статуса выполнения и доступности скачивания отчета. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | Безопасное скачивание сформированного архива отчета о соответствии. | AdminOnly | `compliance_reports.view` |

---

## See Also

- [Модуль комплаенса](../../technical-docs/18-module-compliance)

