# Centre d'Attention & Gestion des Exceptions

Détection automatique des paniers bloqués, écarts de règlements, options échues et doublons.

Le Centre d'Attention signale aux exploitants les anomalies nécessitant une action humaine corrective.

> [!WARNING]
> **Détection Proactive d'Anomalies**
> 
> Des robots d'arrière-plan traquent les incohérences avant qu'elles ne causent des litiges ou des pertes de CA.

## Classification des Exceptions Opérationnelles

Catégorisation automatique selon le degré d'urgence et l'impact client.

## Purge Automatique des Options Périmées

Processus d'arrière-plan libérant les verrous orphelins dans Redis et nettoyant la base toutes les minutes.

## APIs du Centre d'Attention

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/venue/attention-items` | Consulter les détails d'une alerte par identifiant | Bearer JWT | `venue.attention.view` |
| `POST` | `/api/v1/venue/attention-items/{id}/resolve` | Résoudre une alerte avec commentaire justificatif d'audit | Bearer JWT | `venue.attention.manage` |

---

## See Also

- [Gestion des Installations et Complexes Sportifs](../../technical-docs/05-module-venue)
- [Espace de Réservation & Verrous 2-Phases](../../technical-docs/05-module-venue)

