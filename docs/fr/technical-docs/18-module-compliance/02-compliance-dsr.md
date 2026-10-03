# Droits des personnes concernées (DSR)

Description

Les demandes de droits des personnes concernées (DSR) sont des demandes formelles de personnes exerçant leurs droits en vertu des lois sur la protection des données. Le module de conformité fournit un flux de travail DSR structuré et complet : soumission, affectation, examen, traitement et clôture — avec un journal d'audit complet en ajout uniquement et un suivi SLA.

> [!NOTE]
> **Politique de Traitement des Demandes DSR**
> 
> Chaque demande de droit des personnes est suivie de manière probante avec validation cryptographique et délais stricts avant purge.

## Types de requêtes

Le système prend en charge cinq types de DSR définis par les réglementations GDPR et CCPA :

| Type de requête | Description | Référence GDPR |
| --- | --- | --- |
| Access | Droit d'accès (Article 15). La personne demande la liste des finalités du traitement, les catégories de données personnelles et les destinataires. | Article 15 |
| Export | Droit à la portabilité des données (Article 20). La personne demande une copie lisible par machine de ses données personnelles. | Article 20 |
| Erasure | Droit à l'effacement / Droit à l'oubli (Article 17). La personne demande la suppression définitive ou l'anonymisation de ses PII. | Article 17 |
| Rectification | Droit de rectification (Article 16). La personne demande la correction de données personnelles inexactes ou incomplètes. | Article 16 |
| Restriction | Droit à la limitation du traitement (Article 18). La personne demande la suspension du traitement tout en conservant le stockage des données. | Article 18 |

## Cycle de vie des demandes

Les tickets DSR sont modélisés comme des transitions d'état avec un cycle d'examen et des barrières de confirmation de sécurité pour éviter les suppressions accidentelles et irréversibles :

```mermaid
graph TD
    submit(["1. Soumettre la demande"])
    %% submit: La personne soumet sa demande via SubmitDsrCommand. Le statut passe à En attente et l'échéance SLA est calculée.
    review(["2. Examen de l'administrateur"])
    %% review: L'administrateur examine la demande via ReviewDsrCommand, passant le statut à Approuvé ou Rejeté.
    confirm{{"3. Confirmer l'effacement"}}
    %% confirm: Les demandes d'effacement nécessitent une confirmation manuelle via ConfirmErasureCommand, définissant la valeur ErasureConfirmed = true.
    executing{{"4. Tâche d'exécution DSR"}}
    %% executing: La tâche DsrExecutionJob, exécutée toutes les 5 minutes, traite les demandes confirmées/approuvées par lots de 50.
    completed(["5. Statut : Terminé"])
    %% completed: Exécuté avec succès sur tous les modules, avec enregistrement de l'horodatage de fin.
    rejected["Statut : Rejeté"]
    %% rejected: La demande est rejetée par l'administrateur pendant l'examen. Les notes de résolution sont enregistrées.
    cancelled["Statut : Annulé"]
    %% cancelled: Les demandes en attente, en examen ou approuvées peuvent être annulées manuellement à tout moment.
    partial["6. Partiellement terminé"]
    %% partial: Si un module échoue, le DSR passe à Partiellement terminé et incrémente le compteur RetryCount (max 3).
    submit -->|"Assigne et passe à En examen"| review
    review -->|"Requis pour l'effacement"| confirm
    review -->|"Rejette la demande"| rejected
    confirm -->|"Prend en charge pour traitement"| executing
    executing -->|"Tous les modules réussissent"| completed
    executing -->|"Un module échoue"| partial
    partial -->|"Réessaye les modules ayant échoué"| executing
    submit -->|"Annule la demande"| cancelled
    review -->|"Annule la demande"| cancelled
```

## Flux d'exécution de l'anonymisation DSR

L'exécution de la demande d'effacement anonymise les données personnelles de manière asynchrone à travers les modules via des implémentations de fournisseurs distribuées :

```mermaid
graph TD
    job(["Déclenchement DsrExecutionJob"])
    %% job: S'exécute toutes les 5 minutes et récupère les demandes d'effacement approuvées prêtes pour traitement.
    check{{"Barrière de contrôle de sécurité"}}
    %% check: Vérifie que ErasureConfirmed = true et que le délai de grâce ErasureExecuteAfter est dépassé.
    token(["Générer le jeton d'anonymisation"])
    %% token: Génère un jeton d'anonymisation SHA-256 sécurisé basé sur l'ID de la personne concernée.
    fanout(["Distribution aux modules"])
    %% fanout: Parcourt tous les fournisseurs de conformité enregistrés implémentant IUserDataAnonymizer.
    exec{{"Exécution sans allocation de mémoire"}}
    %% exec: Exécute les mises à jour de base de données via ExecuteUpdateAsync d'EF Core pour effacer les champs PII.
    eval["Évaluer les résultats"]
    %% eval: Vérifie les rapports d'exécution des modules pour confirmer leur succès.
    comp(["Définir le statut : Terminé"])
    %% comp: Le ticket DSR est marqué comme Terminé et l'horodatage CompletedAt est stocké.
    part["Définir le statut : Partiellement terminé"]
    %% part: Enregistre l'erreur, incrémente RetryCount et met en file d'attente les modules ayant échoué (max 3).
    job -->|"récupère le lot"| check
    check -->|"si les barrières de sécurité sont franchies"| token
    token -->|"génère le jeton"| fanout
    fanout -->|"appelle les anonymiseurs"| exec
    exec -->|"rassemble les statuts"| eval
    eval -->|"si tous réussissent"| comp
    eval -->|"si l'un d'eux échoue"| part
```

## Suivi SLA et calcul des échéances

Les réglementations de conformité imposent des délais de réponse stricts. SCRIPE calcule et suit automatiquement les métriques SLA sur le tableau de bord d'administration :

> [!WARNING]
> **Logique d'échéance SLA**
> 
> Les échéances sont calculées lors de la soumission en lisant le profil de réglementation actif (GDPR : 30 jours, CCPA : 45 jours). La progression du SLA est calculée dynamiquement sous forme de pourcentage : (Heure actuelle - CreatedAt) / (Échéance - CreatedAt) * 100.

### Moteur d'escalade et alertes

La tâche DsrEscalationJob s'exécute quotidiennement à 08:00 UTC pour évaluer la consommation du SLA et escalader les tickets en retard :

## Architecture de fournisseurs extensible

Pour maintenir un couplage faible, le module de conformité communique avec les autres modules en utilisant les abstractions IUserDataProvider et IUserDataAnonymizer :

> [!NOTE]
> **Intégration du module d'identité**
> 
> IdentityUserDataProvider exporte les métadonnées de profil, les sessions de connexion actives et les comptes externes liés. IdentityUserDataAnonymizer utilise des mises à jour de base de données ultra-performantes et sans allocation de mémoire pour remplacer les noms par le jeton d'anonymisation, formater les e-mails sous la forme {token}@anonymized.invalid, définir les numéros de téléphone sur null et marquer les adresses IP de session comme 'ANONYMIZED'.

> [!NOTE]
> **Intégration du module de conformité**
> 
> ComplianceUserDataProvider exporte les journaux de requêtes et les entrées du registre de consentement. ComplianceUserDataAnonymizer efface les informations personnelles des anciennes DSR (SubjectEmail et RequesterNotes) et des journaux de consentement (IpAddress et UserAgent).

## Référence des entités

L'agrégat central mémorise les métadonnées, l'état d'avancement, les identifiants certifiés et les horodatages d'exécution.

| Champ | Type | Description |
| --- | --- | --- |
| Id | Guid | Identifiant unique de la demande DSR. |
| TenantId | Guid | Clé étrangère référençant le contexte du locataire. |
| SubjectEmail | String | Adresse e-mail de la personne concernée (anonymisée lors de l'effacement). |
| RequestType | Enum | Type de DSR (Accès, Exportation, Effacement, Rectification, Limitation). |
| Status | Enum | Statut actuel du cycle de vie de la demande. |
| Deadline | DateTime | Échéance de réponse SLA calculée. |
| ErasureConfirmed | Boolean | Drapeau logique déverrouillant les demandes d'effacement pour les tâches en arrière-plan. |
| ErasureExecuteAfter | DateTime? | Seuil d'exécution imposant le délai de grâce adaptatif. |
| ExportFileUrl | String | URL de téléchargement du fichier compressé des données exportées. |
| AssignedTo | Guid? | Clé étrangère référençant l'administrateur assigné. |
| RetryCount | Integer | Nombre actuel de tentatives de réessai pour les exécutions de modules ayant échoué. |
| CompletedAt | DateTime? | Horodatage indiquant quand la DSR a été terminée. |

## Gestionnaires CQRS & Événements Métiers

Acheminement des demandes via commandes CQRS déclenchant l'anonymisation dans tous les modules connectés.

<!-- SubmitDsrCommandHandler.cs -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## Points d'accès API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | Soumettre une nouvelle demande d'exercice de droits (Accès, Rectification, Effacement). | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | Lister les demandes des personnes concernées avec statut et respect des SLA. | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | Consulter le cycle de vie complet, les journaux d'analyse et pièces jointes du ticket. | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | Passer une demande en revue et consigner les conclusions de l'officier de conformité. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/confirm` | Exécuter les actions automatisées et valider la clôture définitive du ticket. | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | Attribuer une demande DSR à un instructeur conformité ou au DPO désigné. | AdminOnly | `compliance_dsr.manage` |

## Guide de démarrage rapide

### Step 1: Alimenter les profils de conformité

Exécutez le seeder de développement pour remplir les profils de réglementation GDPR et CCPA avec les jours SLA.

### Step 2: Soumettre une demande de personne concernée

Utilisez le point d'accès POST pour enregistrer une nouvelle demande. Le système valide les contraintes d'entrée et calcule l'échéance.

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: Examiner et approuver

L'agent de conformité assigné examine le ticket. Approuver une DSR d'effacement définit le délai de grâce et attend la confirmation finale.

---

## See Also

- [Module de Conformité](../../technical-docs/18-module-compliance)
- [Tâches en Arrière-plan (Background Jobs)](../../technical-docs/23-infrastructure)

