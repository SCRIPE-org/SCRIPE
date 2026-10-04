# Isolation des Données Locataires

Vos données d'entreprise sont isolées et chiffrées de façon étanche par rapport à toute autre organisation sur SCRIPE.

Vos données vous appartiennent exclusivement. Chaque organisation abonnée à SCRIPE bénéficie d'un espace logiciel hermétique et sécurisé.

## Ce que l'Isolation Signifie pour Votre Activité

Considérez votre espace SCRIPE comme un bureau privatif sécurisé au sein d'un bâtiment moderne : aucune autre entreprise ne peut y pénétrer ni observer vos dossiers.

### users Données Collaborateurs & Utilisateurs

Comptes, profils et habilitations sont confinés de manière absolue à votre propre périmètre.

### folder Fichiers & Documents Stockés

L'ensemble des documents déposés est hébergé dans des volumes réservés et chiffrés pour votre entreprise.

### settings Paramétrages & Préférences

Vos règles de gestion, workflows et intégrations demeurent strictement confidentiels.

### bell Flux d'Alertes et Notifications

Les messages et rappels internes sont adressés exclusivement aux utilisateurs de votre organisation.

### clipboard-list Journaux d'Audit Immuables

Traçabilité intégrale et infalsifiable de toutes les actions, consultable uniquement par vos auditeurs.

### shield Rôles et Droits Granulaires

L'application des droits d'accès est strictement circonscrite à l'espace de votre société.

## Deux Entreprises, Zéro Chevauchement de Données

Quel que soit le nombre d'organisations clientes, chaque périmètre de données demeure complètement indépendant.

```text
┌──────────────────────────────────────────────────────────────────┐
│                        SCRIPE Platform                           │
│                                                                  │
│  ┌───────────────────────────┐   ┌───────────────────────────┐  │
│  │      Company A Workspace  │   │      Company B Workspace  │  │
│  │  ─────────────────────── │   │  ─────────────────────── │  │
│  │  👥  Team: 42 members     │   │  👥  Team: 18 members     │  │
│  │  📁  Files: 1,200 items   │   │  📁  Files: 340 items     │  │
│  │  ⚙️   Settings: Custom    │   │  ⚙️   Settings: Custom    │  │
│  │  📋  Audit Logs: Private  │   │  📋  Audit Logs: Private  │  │
│  │  🔔  Notifications: Own   │   │  🔔  Notifications: Own   │  │
│  │                           │   │                           │  │
│  │  ❌ Cannot see Company B  │   │  ❌ Cannot see Company A  │  │
│  └───────────────────────────┘   └───────────────────────────┘  │
│                                                                  │
│              🔒 Zero Cross-Workspace Data Access 🔒              │
└──────────────────────────────────────────────────────────────────┘
```

## Sécurité Native Fondée sur le Zero-Trust

SCRIPE a été conçu dès l'origine pour rendre impossible tout franchissement de cloison entre locataires, à tous les niveaux architecturaux.

- Chaque requête logicielle est bridée à votre identifiant d'organisation pour empêcher tout accès croisé
- Jetons d'authentification associés cryptographiquement à votre espace de travail
- Intervention du support SCRIPE soumise à votre accord explicite préalable avec traçabilité complète
- Chiffrement systématique des données au repos et lors des flux réseau
- Isolation imposée au niveau des requêtes en base de données, immunisant le système contre d'éventuels bugs applicatifs

> [!TIP]
> Le cloisonnement au niveau de la base de données assure qu'aucune anomalie de programmation ne puisse divulguer vos informations.

## Conformité et Préparation aux Audits

Notre modèle d'isolation répond aux exigences les plus strictes : RGPD, SOC 2 et normes de protection des données personnelles.

### file-check Conformité RGPD et Protection de la Vie Privée

Outils natifs de restitution et de purge des données facilitant le respect des droits des personnes.

### activity Piste d'Audit Opposable

Enregistrement chronologique inaltérable, idéal pour les contrôles réglementaires et audits de conformité.

### lock Chiffrement de Pointe

Chiffrement AES-256 pour les données persistées et protocole TLS 1.3 pour tous les flux.

### map-pin Options de Souveraineté et Résidence des Données

Sélection de la zone géographique d'hébergement afin de respecter les impératifs légaux de localisation.

| Domaine de Conformité | Dispositif SCRIPE | Bénéficiaires |
| --- | --- | --- |
| Isolation des données | Ségrégation stricte des données au niveau base de données | Toutes les entreprises |
| Pistes d'audit | Journaux d'audit immuables pour chaque action, exportables | Secteurs régulés : finance, santé, organismes publics |
| Chiffrement des données | AES-256 au repos, TLS 1.3 en transit | Toutes les entreprises traitant des données sensibles |
| Résidence des données | Choix de la région géographique de stockage | Entreprises soumises à des obligations de souveraineté locale |

## Questions Fréquentes sur l'Isolation

- Les collaborateurs de SCRIPE peuvent-ils accéder à mes données ? Seulement sur votre autorisation expresse et sous contrôle d'audit permanent.
- Que deviennent mes données en cas de résiliation ? Elles sont conservées 30 jours pour export avant suppression définitive et irréversible.
- Puis-je exporter l'intégralité de mes données ? Oui, nos fonctionnalités Enterprise permettent des extractions complètes à tout moment.
- Mes données partagent-elles la même base que d'autres entreprises ? L'étanchéité logique et cryptographique est absolue ; des bases isolées physiquement sont proposées en formule Enterprise.

> [!NOTE]
> La souveraineté et la sécurité de vos données sont absolues. Nous mettons à la disposition de vos équipes techniques l'ensemble des éléments de conformité.

---

## See Also

- [Architecture Multi-Tenant d'Entreprise](../../commercial-docs/22-enterprise)
- [Engagements de Niveau de Service (SLA)](../../commercial-docs/22-enterprise)
- [Protection des Données & Confidentialité](../../commercial-docs/23-security)

