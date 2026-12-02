# Fondations partagées pour l'idempotence et la recherche

Rejeu des intentions métier détenues par chaque module et recherche multilingue respectant les autorisations.

SCRIPE fournit des primitives réutilisables d'idempotence et de recherche. Elles ne possèdent ni les données métier ni les politiques des modules ; chaque contexte délimité les adopte via ses propres couches applicatives et d'infrastructure.

## Propriété des modules et frontières

Le module propriétaire conserve son DbContext, ses reçus durables, ses filtres de tenant, ses contrôles PBAC et de sécurité au niveau des champs, ses règles de fonctionnalités et quotas, ainsi que son contrat de réponse. Le Core partagé peut normaliser ou classer les valeurs fournies par l'appelant, mais ne consulte pas la persistance d'un autre module et ne définit pas les politiques de contact, de doublon ou de fusion de Party.

## Idempotence côté serveur

Utilisez une clé stable par intention métier. Le module propriétaire enregistre son reçu avec la mutation et les effets de quota ou d'outbox requis dans la même transaction locale lorsque son implémentation garantit cette atomicité. Une clé et une requête canonique identiques peuvent rejouer le résultat enregistré ; une requête modifiée avec la même clé doit provoquer un conflit. Vérifiez à nouveau le tenant et les autorisations actuels avant le rejeu. L'outbox est livrée au moins une fois : les consommateurs durables doivent traiter les doublons et valider un reçu Inbox avec leur propre effet.

```text
Intent key K1 + payload A → first request
Retry K1 + payload A → same-intent replay candidate
Retry K1 + payload B → conflict candidate
New business intent → new key K2
```

> [!TIP]
> La clé correspond à une intention utilisateur, pas à une tentative réseau. Vérifiez le contrat de l'endpoint, la portée et la durée de conservation de la clé, ainsi que le contrôle d'autorisation au moment du rejeu.

## Cycle de vie de l'intention frontend

Créez la clé d'idempotence au début d'une intention métier et conservez-la pour les nouvelles tentatives de cette même intention inchangée, y compris après la perte d'une réponse. Une charge utile modifiée ou une nouvelle intention nécessite une nouvelle clé. Les nonces de protection contre le rejeu sont propres à chaque tentative et ne remplacent pas la clé métier stable. Le transport Axios partagé ne rend pas automatiquement chaque POST rejouable ; l'appelant doit choisir le contrat d'idempotence de l'endpoint.

## Recherche multilingue et autorisations

Utilisez un profil de normalisation versionné et des classes de correspondance explicites : exacte, préfixe, jetons ou approximative. Le profil 3 retire les harakats arabes et les accents latins tout en préservant les signes combinatoires des autres écritures. OrganizationCore lit les profils 3, 2 et 1 et écrit les profils 3 et 2 pendant une reprise bornée lancée par un opérateur. La similarité approximative aide à retrouver des éléments, mais ne prouve pas une identité et n'autorise pas une fusion. Le module propriétaire applique les filtres tenant, PBAC, sécurité des champs, fonctionnalités et quotas avant les résultats ou leurs nombres observables ; il borne aussi les pages et fixe un tri déterministe. La normalisation du téléphone et de l'email sert à la comparaison, pas à établir l'identité.

## Adoption et limites des preuves

OrganizationCore est un consommateur vérifié pour la recherche de branches sur PostgreSQL et SQL Server. HRMS est un consommateur vérifié pour la recherche limitée par alias de domaine email via son chemin HTTP enregistré sur PostgreSQL. Ces résultats ne prouvent que les comportements couverts par leurs tests. Party reste indépendante : les helpers partagés et le contrat de transfert ne signifient pas que Party les a adoptés et n'autorisent aucun accès à sa persistance. La recherche des utilisateurs et administrateurs Identity dispose de preuves dépôt/fournisseur sur PostgreSQL et SQL Server LocalDB. Un test HTTP/API ciblé sur PostgreSQL vérifie également la recherche d’une adresse stockée avec un domaine Unicode via son alias ASCII/IDNA, ainsi que l’absence de résultats et de comptage lorsque le champ e-mail est masqué par la FLS (étapes 268 et 290). Oracle reste non vérifié en exécution.

---

## See Also

- [Modèle Outbox](../../technical-docs/23-infrastructure)
- [Répertoire du personnel & cadres de compétences](../../technical-docs/09-module-hrms)

