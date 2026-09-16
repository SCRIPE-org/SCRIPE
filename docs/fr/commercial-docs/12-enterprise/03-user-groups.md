# Groupes d'Utilisateurs d'Entreprise

Gérez sans effort des milliers d'administrateurs avec des groupes d'utilisateurs hiérarchiques, une fusion de sécurité additive et des opérations massives en cascade.

L'attribution d'autorisations individuelles à une flotte de 5 000 utilisateurs professionnels est un cauchemar opérationnel. SCRIPE résout ce problème avec les Groupes d'Utilisateurs d'Entreprise. Définissez un groupe organisationnel une fois — attribuez ses rôles actifs, verrouillez ses restrictions de champs spécifiques et ajoutez-y des utilisateurs. Ils hériteront instantanément d'une matrice de sécurité mathématiquement compilée et incassable lors de leur prochaine connexion.

## Provisionnement Instantané de Flotte

Développez vos effectifs sans augmenter vos frais généraux informatiques. Créez un groupe 'Responsables Financiers' avec un accès en lecture/écriture aux registres, attachez 50 nouvelles recrues en une seule opération de masse, et garantissez complètement leurs postures de sécurité identiques.

**User Group Assignment Flow**

```mermaid
graph TD
    group(["User Group (e.g. Finance Team)"])
    roles(["Assigned Roles (Auditor, Accountant)"])
    restrictions{{"Restrictions (Hide Salary, SSN)"}}
    admin1["Admin A"]
    admin2["Admin B"]
    roles --> group
    restrictions --> group
    group -->|"Gains all roles & restrictions instantly"| admin1
    group -->|"Gains all roles & restrictions instantly"| admin2
```

## Masquage Composé au Niveau du Champ

La sécurité est strictement additive et le 'Refus' gagne toujours. Si un cadre a un accès direct pour voir les profils des employés, mais est temporairement placé dans le groupe 'Auditeurs Externes' qui restreint la visualisation des numéros de sécurité sociale, la charge utile (payload) de l'API résultante annulera (null) de manière transparente les champs SSN. Le frontend s'affichera parfaitement sans planter, et les données ne quitteront jamais le serveur.

| Scenario | Restriction A | Restriction B | Result |
| --- | --- | --- | --- |
| Single Group | Hide [Salary] | None | Salary hidden |
| Multiple Groups | Group 1: Hide [Salary] | Group 2: Hide [SSN] | Salary AND SSN hidden |
| Direct Role + Group | Role: Hide [Email] | Group: Hide [Phone] | Email AND Phone hidden |

## Opérations Massives en Cascade

Lorsqu'un service entier est fermé ou compromis, les administrateurs n'ont pas le temps de désactiver minutieusement les utilisateurs un par un. Les groupes d'utilisateurs SCRIPE prennent en charge des opérations de masse en cascade et instantanées qui propagent agressivement les changements d'état aux administrateurs associés.

### trash Suppressions Douces en Cascade

Éliminez un groupe d'utilisateurs et, en option, effectuez instantanément une suppression douce (soft-delete) de chaque administrateur dépendant exclusivement de ce groupe.

### power Verrouillages de Sécurité en Cascade

Faites passer le statut d'un groupe d'utilisateurs à Inactif et paralysez en option les capacités de connexion de tous les membres concernés en quelques millisecondes.

### shield Immunité des Comptes Protégés

Les opérations de masse sont dangereuses. Notre architecture immunise nativement les administrateurs racines 'Protégés'. Même si une suppression en cascade frappe l'ensemble du locataire, le propriétaire du système d'origine reste totalement épargné.

### users Filets de Sécurité Architecturaux

SCRIPE vous empêche de laisser des administrateurs complètement orphelins. Lorsqu'un groupe est supprimé, les utilisateurs sont récupérés en toute sécurité et réaffectés à un rôle 'System_default' immuable, garantissant qu'ils peuvent toujours s'authentifier mais ne possèdent aucune capacité destructrice.

## ROI d'Entreprise et Mise à l'Échelle Débloqués

Cessez de gaspiller des cycles d'ingénierie coûteux à construire des pipelines de provisionnement personnalisés. La mise en œuvre des groupes d'utilisateurs natifs de SCRIPE permet d'économiser des mois de dette architecturale. Observez comment la transition d'une attribution de rôles plate 1:1 améliore considérablement la posture de sécurité et réduit la charge opérationnelle informatique de plus de 90 %.

| [Legacy 1:1 Provisioning] | [SCRIPE Group Provisioning] |
| --- | --- |
| ❌ 1:1 Role assignments (O(N) complexity) | ✅ O(1) Role assignments via Group inheritance |
| ❌ Manual audits of 500+ individual staff profiles | ✅ Audit a single group to secure 500+ staff members instantly |
| ❌ No atomic way to instantly suspend a compromised department | ✅ One-click cascading suspension of entire organizational units |
| ❌ Custom scripts needed to determine effective overlapping permissions | ✅ Native zero-latency Additive Union calculation at login |

## Conçu pour la Gouvernance Organisationnelle

### activity Piste d'Audit Granulaire

Chaque modification—ajout de membres, modification de schémas de rôles, ajustement de restrictions—génère des journaux d'événements immuables et très détaillés, diffusés instantanément via SignalR.

### zap Évaluation à Latence Zéro

Les groupes, rôles et restrictions sont précompilés et aplatis directement dans la charge utile JWT, entraînant zéro recherche dans la base de données pendant les vérifications d'autorisation de l'API à l'exécution.

### lock Isolation Absolue du Locataire

Les groupes d'utilisateurs sont strictement limités à l'ID du locataire résolveur. La pollution de groupes entre locataires est architecturalement impossible sous les filtres de requête globaux (Global Query Filters) d'EF Core.

### refresh-cw Synchronisation Destructrice (Nuke-and-Pave)

Les mises à jour massives des charges utiles de l'interface utilisateur (comme le changement de 50 rôles) sont gérées à l'aide d'un algorithme 'nuke-and-pave' renforcé qui valide strictement l'état avant de valider (commit).

---

## See Also

- [Contrôle d'Accès Granulaire](../../commercial-docs/12-enterprise)
- [Architecture Multi-Tenant d'Entreprise](../../commercial-docs/12-enterprise)

