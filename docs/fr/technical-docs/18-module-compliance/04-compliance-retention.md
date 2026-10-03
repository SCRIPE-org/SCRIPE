# Politiques de conservation des données

Définir les périodes de conservation et les actions d'expiration (Suppression ou Anonymisation) pour l'Article 5(1)(e) du RGPD.

Définissez la durée de conservation de catégories de données et ce qui se passe à l'expiration. SCRIPE applique cela automatiquement via des tâches en arrière-plan.

> [!WARNING]
> **Avertissement : Opération Définitive**
> 
> La purge selon les règles de rétention détruit ou anonymise irréversiblement les données. Vérifiez vos règles avant automatisation.

## Processus d'Évaluation de Rétention

Le moteur scanne régulièrement les bases pour vérifier l'âge des enregistrements face aux plafonds légaux.

```mermaid
graph TD
    trigger(["Déclencheur Cron"])
    %% trigger: Tâche d'arrière-plan récurrente qui déclenche l'évaluation des règles de conservation.
    fetch(["Lecture des Politiques"])
    %% fetch: Interroge les politiques de conservation actives et les profils juridiques du locataire.
    loop{{"Itérateur par Lots"}}
    %% loop: Parcourt les entités candidates arrivées à expiration par lots transactionnels.
    execution(["Exécution de la conservation"])
    %% execution: Piste d'audit de l'action de destruction
    anonymizers(["Moteur d'Anonymisation"])
    %% anonymizers: Applique un masquage cryptographique ou une pseudonymisation aux données sensibles.
    destruct(["Agent de Destruction"])
    %% destruct: Exécute la suppression définitive en cascade des enregistrements expirés.
    complete(["Finalisation du Cycle"])
    %% complete: Clôture l'état d'exécution, met à jour les métriques et libère les verrous.
    audit(["Journal d'Audit"])
    %% audit: Ajoute un reçu d'exécution infalsifiable à la piste d'audit de conformité.
    trigger -->|"Déclencheur vers Lecture"| fetch
    fetch -->|"Politiques vers Itérateur"| loop
    loop -->|"Lot vers Exécution"| execution
    execution -->|"Exécution vers Anonymisation"| anonymizers
    anonymizers -->|"Anonymisation vers Destruction"| destruct
    destruct -->|"Destruction vers Finalisation"| complete
    complete -->|"Finalisation vers Journal d'Audit"| audit
```

## Actions d'expiration

À l'expiration, SCRIPE applique l'une des deux actions :

| Type d'Action | Description | Cas d'Usage Principaux |
| --- | --- | --- |
| Hard Delete | Supprime définitivement et physiquement les enregistrements et leurs dépendances. | Suppression légale obligatoire, caches temporaires, sessions de travail échues. |
| Soft Delete | Désactive les enregistrements et les exclut des requêtes tout en conservant l'historique. | Entités métier soumises à obligation de conservation légale ou litige. |
| Anonymize | Remplace les DCP par des jetons pseudonymes en préservant les statistiques d'ensemble. | Transactions financières, métriques analytiques, historique de commandes, factures. |

## Enregistrement des Services de Rétention

Déclaration des évaluateurs métier et planification des exécutions régulières avec Hangfire.

<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## Modèle de Données de Rétention

Règles paramétrables définissant les tables cibles, durées en jours et actions applicables (anonymiser ou purger).

| Nom du Champ | Type de Données | Définir les périodes de conservation et les actions d'expiration (Suppression ou Anonymisation) pour l'Article 5(1)(e) du RGPD. |
| --- | --- | --- |
| TenantId | Guid | Espace locataire propriétaire de cette règle de politique de conservation. |
| RegulationProfileId | Guid | Profil réglementaire de juridiction régissant cette politique. |
| Name | String | Nom descriptif de la politique de conservation. |
| Description | String? | Justification métier détaillée et périmètre de la politique de conservation. |
| Category | Enum | Catégorie de données ciblée par ce calendrier de conservation. |
| RetentionDays | Int32 | Durée de conservation par défaut en jours avant l'exécution de l'action. |
| MinRetentionDays | Int32 | Délai légal minimal de conservation avant que l'effacement soit autorisé. |
| MaxRetentionDays | Int32 | Durée maximale autorisée selon le principe de limitation de conservation du RGPD. |
| ExpiryAction | String | Action automatique à l'expiration (Suppression, Soft-Delete ou Anonymisation). |
| NextEvaluationAt | DateTime | Horodatage prévu pour la prochaine évaluation automatisée de la politique. |
| IsActive | Boolean | Indique si la politique de conservation est active et exécutée en tâche de fond. |

## Endpoints API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | Lister toutes les politiques et calendriers de conservation configurés pour le locataire. | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | Modifier les délais de conservation, actions à l'expiration ou l'état d'activation. | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | Consulter l'historique d'exécution de la conservation et les volumes purgés. | AdminOnly | `compliance_retention.view` |

---

## See Also

- [Module de Conformité](../../technical-docs/18-module-compliance)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)

