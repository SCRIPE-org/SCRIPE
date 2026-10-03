# Gestion des clés et chiffrement d'enveloppe

Chiffrement d'enveloppe multi-tenant d'entreprise, rotation du trousseau racine de la plateforme, liaison AAD du texte chiffré et ré-emballage sans indisponibilité.

Lors du stockage de champs personnalisés confidentiels ou secrets — tels que les identifiants fiscaux, jetons biométriques, données bancaires ou habilitations de sécurité — SCRIPE applique un chiffrement d'enveloppe de niveau matériel. Chaque valeur est protégée par AES-256-GCM avec des clés cryptographiques uniques par tenant dérivées via HKDF-SHA256 à partir du trousseau racine actif de la plateforme. Le texte chiffré ne peut être falsifié ni déchiffré sous un autre tenant, et peut être ré-emballé en toute sécurité lors des rotations de clés sans aucune indisponibilité.

> [!TIP]
> **Modèle Zero-Trust pour entreprise**
> 
> Le chiffrement n'est pas un simple masquage cosmétique en base de données : le texte chiffré est lié cryptographiquement à son tenant, son entité et sa définition de champ via les données authentifiées supplémentaires (AAD) de l'AES-GCM. Si un attaquant modifie un seul octet ou copie le texte chiffré vers un autre enregistrement, l'authentification échoue immédiatement.

## Architecture cryptographique centrale

Le sous-système de chiffrement s'articule autour de cinq couches de sécurité résilientes :

### key Trousseau racine multi-versions

Clé active de plateforme pour les nouvelles écritures et catalogue de clés historiques conservées pour des lectures fluides sans interruption.

### shield Dérivation HKDF par tenant

Clés secrètes isolées par tenant dérivées de façon déterministe par HKDF-SHA256 avec sel de code tenant et balises applicatives.

### layers Cadre binaire Magic Frame v2

En-tête binaire compact codant la version, l'ID de clé de plateforme, la version de clé tenant, un vecteur de 96 bits et une balise d'authentification de 128 bits.

### lock Liaison cryptographique AAD

Le texte chiffré est lié mathématiquement à TenantId, EntityId et FieldDefinitionId, empêchant les attaques par injection inter-entités.

### refresh Migration par ré-emballage direct

Un travailleur en arrière-plan parcourt la base de données par lots de curseurs pour ré-emballer les données sous les nouvelles clés sans verrouillage de tables.

### terminal Opérations unifiées CLI et Studio

Gestion opérationnelle complète via `scripe crypto` et le tableau de bord visuel SCRIPE Studio.

## Dérivation de clé fractionnée à double enveloppe

SCRIPE applique une séparation cryptographique à divulgation nulle de connaissance (Zero-Knowledge) entre les opérateurs et les données des locataires :

| Composant de clé | Stockage et garde | Responsabilité cryptographique |
| --- | --- | --- |
| KEK maître de plateforme | Environnement d'hôte / KMS (`.env`) | Root Key Encryption Key (KEK). Chiffre les secrets des locataires au repos. Les opérateurs ne peuvent pas lire les données sans le secret du locataire. |
| Secret cryptographique du locataire | Base de données du locataire (`EncryptedTenantSecret`) | Secret CSPRNG unique de 256 bits par locataire. Stocké chiffré sous la clé KEK active de la plateforme. |
| Clé de chiffrement des données dérivée (DEK) | Mémoire volatile uniquement (HKDF) | Dérivée à l'exécution via HKDF-SHA256 par combinaison de la clé plateforme et du secret locataire. Jamais conservée sur disque. |
| Étiquette AAD contextuelle | Enveloppe AES-256-GCM | Lie cryptographiquement le texte chiffré à TenantId, EntityId et FieldId, empêchant les attaques par rejeu inter-entités. |

> [!NOTE]
> **Provisionnement automatique instantané**
> 
> Lors de la création d'un locataire, `ITenantCryptographicProvisioner` provisionne automatiquement un secret de 256 bits enveloppé sous la clé active. Les locataires peuvent immédiatement créer des champs confidentiels.

## Spécification de transmission Magic Frame v2

Les valeurs chiffrées sont persistées sous forme de trames binaires compactes encodées en base64 conformes à la spécification v2 :

| Décalage d'octets | Champ d'en-tête | Longueur | Rôle cryptographique |
| --- | --- | --- | --- |
| Byte 0 | Version Header | 1 Byte | Octet de version Magic Frame (0x02 pour les trames authentifiées v2). |
| Bytes 1–4 | Platform Key ID | 4 Bytes (UInt32BE) | Entier 32 bits (Big-endian) identifiant la clé racine de plateforme dans le trousseau. |
| Bytes 5–6 | Tenant Key Version | 2 Bytes (UInt16BE) | Entier 16 bits (Big-endian) identifiant la version de rotation de clé du tenant. |
| Bytes 7–18 | AES Initialization Vector (Nonce) | 12 Bytes | Vecteur d'initialisation aléatoire cryptographiquement sûr de 96 bits généré par opération. |
| Bytes 19–34 | AES-GCM Authentication Tag | 16 Bytes | Balise d'authentification GCM de 128 bits vérifiant l'intégrité du texte chiffré et de l'AAD. |
| Bytes 35+ | Encrypted Ciphertext Payload | Variable | Données utiles du champ chiffrées en AES-256-GCM. |

> [!NOTE]
> **Données authentifiées supplémentaires (AAD)**
> 
> Pendant le chiffrement et le déchiffrement, le moteur transmet `tenantId:entityId:fieldDefinitionId` comme données authentifiées supplémentaires (AAD) au chiffreur GCM. Cela garantit qu'un numéro fiscal chiffré de l'entreprise A ne peut être copié par un administrateur indélicat dans les dossiers de l'entreprise B, ni déplacé vers un autre champ du même enregistrement.

## Cycle de vie des clés et verrous stricts

Les opérations sur les clés de tenant suivent un cycle de vie strict et auditable conçu pour empêcher toute fuite de données non chiffrées :

### Step 1: 1. Verrou obligatoire d'initialisation

Les administrateurs ne peuvent pas créer de champs personnalisés 'Confidentiel' ou 'Secret' tant que la clé cryptographique du tenant n'est pas initialisée. Le validateur d'API applique cette règle côté serveur.

### Step 2: 2. Rotation de clé sans indisponibilité

La rotation d'une clé génère la version N+1 pour les nouvelles écritures tandis que la version N reste active dans le trousseau. Les enregistrements historiques restent instantanément lisibles.

### Step 3: 3. Ré-emballage en tâche de fond non bloquante

Un service d'arrière-plan (`TenantKeyRewrapJob`) analyse les enregistrements par lots de curseurs, déchiffre avec les clés historiques et ré-encrypte avec la version active N+1.

### Step 4: 4. Piste d'audit cryptographique

Chaque création, rotation, révocation de clé et chaque révélation de valeur de champ est enregistrée de façon immuable avec identité, adresse IP et horodatage.

## Moteur de migration par ré-emballage en direct

Les jeux de données d'entreprise à grande échelle nécessitent une migration des clés sans coupure ni verrouillage de tables :

| Stratégie opérationnelle | Implémentation du moteur |
| --- | --- |
| Zéro verrouillage de table | Utilise une pagination par curseur et une concurrence optimiste (`RowVersion`) pour mettre à jour les lignes sans verrou exclusif. |
| Traitement par lots configurable | Traite 500 enregistrements par itération, régulant l'exécution pour préserver les performances I/O en production. |
| Résistant aux pannes et idempotent | En cas de redémarrage du processus, le curseur reprend au dernier décalage validé. Les enregistrements déjà migrés sont ignorés. |
| Métriques et progression en temps réel | Transmet le nombre de réussites, d'échecs et le pourcentage d'avancement au tableau de bord Studio et au portail d'administration. |
| Ré-enveloppement de cluster de plateforme | Migration initiée par le SuperAdmin ré-enveloppant tous les secrets des locataires sous la nouvelle clé plateforme et mettant à jour les données sans interruption. |

## Interfaces de gestion

Les opérateurs et développeurs disposent de trois interfaces complémentaires pour administrer le chiffrement :

- Portail de sécurité du tenant : interface web à `/custom-fields/security` pour la rotation autonome et le suivi du ré-emballage.
- SCRIPE CLI : outillage en ligne de commande complet via `scripe crypto status`, `rotate`, `rewrap`, `verify` et `revoke`.
- SCRIPE Studio : tableau de bord interactif à `/crypto` avec tables de trousseaux et barres de progression en direct.

---

## See Also

- [Sécurité au niveau du champ](../../technical-docs/15-module-custom-fields)
- [Module des Champs Personnalisés](../../technical-docs/15-module-custom-fields)
- [Rôles et Permissions (RBAC)](../../technical-docs/03-module-identity)

