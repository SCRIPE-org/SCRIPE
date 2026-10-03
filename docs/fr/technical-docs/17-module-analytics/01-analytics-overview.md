# Analytique des Revenus et Décisionnel

Suivi des revenus MRR/ARR, analyses de cohortes, projection d'attrition et indices de vitalité des comptes.

Prenez des décisions éclairées pour votre croissance : le module Décisionnel transforme vos données d'activité en perspectives claires.

> [!NOTE]
> **Outils BI Intégrés sans Surcoût**
> 
> Instantanés nocturnes automatiques fournissant des tableaux de bord fiables sans ralentir la production.

## Qu'est-ce que le Socle d'Événements Analytiques ?

Un événement métrique est un fait immuable avec nom, module source, entité facultative, horodatage UTC et valeur chiffrée. Les faits sont enregistrés en mode append-only et agrégés quotidiennement pour des analyses instantanées.

### chart Ajout Exclusif (Append-Only)

Faits pérennes enregistrés une seule fois et jamais modifiés ni effacés via l'interface utilisateur.

### shield Périmètre Locataire Hermétique

Chaque fait et chaque projection quotidienne est strictement restreint au locataire concerné.

### refresh Consolidation Quotidienne Automatisée

Les événements sont compilés chaque nuit en totaux journaliers pour alimenter les indicateurs sans latence.

### check Enregistrement Idempotent Garanti

Une clé d'unicité protège contre le double comptage lors de réémissions accidentelles.

## Modèle de Données Analytique

Stocke l'identifiant locataire, le module émetteur, la date et la métrique. Les consolidations agrègent les volumes par journée.

## Capture Directe en Transaction

Les composants font appel à IAnalyticsRecorder au sein de leur propre transaction pour un enregistrement unifié.

## Étanchéité Multi-Locataires

Les événements et leurs consolidations sont scellés au niveau de la base de données sous l'identifiant du locataire.

## Habilitations et Droits

Le module requiert uniquement l'autorisation analytics-events.view pour la consultation des rapports opérationnels.

---

## See Also

- [Gestion des Tâches et Projets](../../technical-docs/16-module-work-management)
- [Collaboration Inter-Modules Approfondie](../../architecture/cross-module-collaboration)

