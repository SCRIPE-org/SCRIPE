# Rapports de conformité

Générer des rapports asynchrones prêts pour l'audit (Aperçu RGPD, Résumé DSR, Audit Consentement, Analyse Conservation, Export Inventaire).

Les rapports de conformité sont générés de manière asynchrone et fournissent des résumés prêts pour l'audit. Ils sont générés en arrière-plan et stockés pour le téléchargement.

> [!TIP]
> **Rapports de Conformité Réglementaire**
> 
> Édition de rapports auditables attestant de l'exécution des DSR, de l'état des consentements et des purges effectuées.

## Compilation des Rapports

Pipeline de synthèse en arrière-plan compilant les preuves de conformité vers des formats normalisés.

| Type de Rapport | Périmètre & Description | Public Destinataire |
| --- | --- | --- |
| GDPR Overview | Synthèse d'audit exhaustive couvrant consentements, volume DSR et inventaire. | Délégués à la Protection des Données (DPO), autorités de contrôle, auditeurs. |
| DSR Summary | Répartition statistique des demandes de droits reçues, traitées et en retard. | Responsables conformité, directions juridiques, responsables relation client. |
| Consent Audit | Journal chronologique détaillé des consentements recueillis et révoqués. | Régulateurs de la vie privée, comités d'audit interne, RSSI. |
| Retention Log | Piste d'audit détaillant les données purgées, anonymisées et les horodatages. | Administrateurs de bases de données, auditeurs de sécurité, responsables du traitement. |
| Data Inventory | Registre des activités de traitement (Article 30) de toutes les données personnelles. | Autorités de contrôle (CNIL), directions juridiques, analystes de risque. |

## Génération asynchrone

Les rapports sont asynchrones pour éviter de bloquer les requêtes HTTP. Le système crée immédiatement un ComplianceReport (IsReady=false) et met la tâche en file d'attente.

> [!NOTE]
> **Formats d'Exportation Pris en Charge**
> 
> Restitution des justificatifs sous forme de fichiers JSON, CSV, PDF et archives scellées par signature.

```mermaid
graph LR
    queue(["En File d'Attente"])
    job{{"Traitement en Cours"}}
    ready(["Rapport Prêt"])
    download(["Téléchargement Sécurisé"])
    queue --> job
    job --> ready
    ready --> download
```

## Commande de Génération de Rapport

Déclenchement d'un rapport avec ciblage des dates, sélection des référentiels et spécification du format.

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

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/reports/generate` | Mettre en file d'attente la génération asynchrone d'un rapport de conformité. | AdminOnly | `compliance_reports.generate` |
| `GET` | `/api/v1/compliance/reports` | Lister tous les rapports de conformité générés et exports en attente. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}` | Consulter les métadonnées, le statut d'exécution et l'éligibilité au téléchargement. | AdminOnly | `compliance_reports.view` |
| `GET` | `/api/v1/compliance/reports/{id}/download` | Télécharger de manière sécurisée et chiffrée l'archive du rapport généré. | AdminOnly | `compliance_reports.view` |

---

## See Also

- [Module de Conformité](../../technical-docs/18-module-compliance)

