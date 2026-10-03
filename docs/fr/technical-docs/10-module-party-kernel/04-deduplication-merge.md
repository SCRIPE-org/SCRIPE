# Moteur de déduplication & fusion sécurisée

Rapprochement phonétique flou, calcul d indice de confiance et fusion sans altération.

Le moteur de déduplication détecte les doublons issus des réservations en ligne, accueils guichet et applications.

> [!WARNING]
> **Fusion de données sans perte**
> 
> La fusion réassigne réservations, règlements et historique vers l fiche pivot en archivant le doublon.

## Algorithme d appariement par logique floue

Notation multicritère pondérant distance de Levenshtein, formats d appels, hachage courriel et date de naissance.

## Parcours de conciliation des fiches

Interface d arbitrage guidée permettant d arbitrer les divergences et sélectionner les valeurs pérennes.

## APIs de déduplication

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/merge-candidates` | Consulter les paires de fiches suspectées d être redondantes | Bearer JWT | `parties.merge.view` |
| `POST` | `/api/v1/party-kernel/merge-candidates/{id}/merge` | Fusionner une fiche redondante dans l fiche pivot | Bearer JWT | `parties.merge.execute` |

---

## See Also

- [Module Party Kernel](../../technical-docs/10-module-party-kernel)
- [Modèle de partie polymorphe & gestion des contacts](../../technical-docs/10-module-party-kernel)

