# Moteur d'Audit & Conformité

Un pipeline d'audit de qualité légale capturant les requêtes HTTP, les instantanés d'entités et les opérations de sécurité sans aucune perte de données.

La gouvernance des données n'est pas négociable. NEXORA dispose d'un système de journalisation d'audit de niveau militaire exécuté en arrière-plan, qui capture chaque mutation, tentative d'authentification et lecture critique à travers tout le monolithe sans dégrader les performances de l'API.

## Pipeline de Capture Asynchrone

Construit sur le modèle de contrainte des intercepteurs d'Entity Framework Core, le pipeline d'audit prend un instantané temporel de vos entités avant et après mutation. Les changements sont sérialisés en JSON et stockés de manière immuable.

**4-Source Audit Pipeline**

```mermaid
graph TD
    s1(["Source 1: API Request Logging"])
    s2(["Source 2: Entity Change Tracking"])
    s3{{"Source 3: Security Event Capture"}}
    s4(["Source 4: Business Operation Audit"])
    agg["Audit Aggregation Service"]
    store["Persistent Storage"]
    rt(["Real-Time SignalR Stream"])
    s1 --> agg
    s2 --> agg
    s3 --> agg
    s4 --> agg
    agg --> store
    agg --> rt
```

## Les Quatre Piliers de la Capture

| Source | What's Captured | Example |
| --- | --- | --- |
| API Requests | Method, URL, status code, IP, user agent, duration | POST /api/users → 201 (45ms) |
| Entity Changes | Before/after values for every field change | Employee.Salary: 5000 → 6000 |
| Security Events | Login, logout, failed auth, password changes, 2FA | Login success from 192.168.1.1 |
| Business Ops | Custom audit entries from domain operations | Invoice #1234 approved by Manager |

## Conçu pour la Conformité

NEXORA offre une voie clé en main vers la conformité ISO 27001, SOC 2, HIPAA et RGPD. Avec une capture d'événements immuable, une attribution garantie et une isolation stricte, les auditeurs peuvent vérifier instantanément l'intégrité des données de votre locataire (tenant).

| Framework | Requirement | NEXORA Coverage |
| --- | --- | --- |
| SOX | Financial audit trail | Complete entity change tracking with before/after values |
| GDPR | Data access logging | All data access logged with user context |
| SOC 2 | Security monitoring | Security events captured and streamed in real-time |
| ISO 27001 | Access control audit | Full RBAC audit with permission changes tracked |
| HIPAA | PHI access tracking | Field-level audit with role-based restrictions |
| PCI-DSS | Transaction logging | All financial operations logged with timestamps |

## Observabilité en Temps Réel

Regardez votre système fonctionner avec une observabilité transparente. L'intégration de Webhooks et les flux SignalR fournissent des informations judiciaires instantanées, permettant à vos équipes DevSecOps de réagir de manière proactive plutôt que réactive.

### zap Flux SignalR en Direct

Observez les événements administratifs et de sécurité circuler en temps réel à travers la plateforme via des WebSockets protégés.

### bar-chart Tableau de Bord Visuel

Explorez instantanément des gigaoctets de données d'audit à l'aide de nos tableaux de bord de reporting Vue/Next.js hautes performances.

### shield Alertes en Temps Réel

Automatisez les alertes de sécurité via des webhooks ou Slack lorsque des seuils d'audit spécifiques à hauts privilèges sont franchis.

### database Rétention Adaptative

Configurez des politiques de stockage à froid (cold-storage) qui archivent ou purgent automatiquement les journaux d'audit en fonction de vos limites temporelles de conformité spécifiques.

## Exportation Légal & SIEM

Exportez des ensembles de données d'audit massifs directement vers des formats CSV ou Excel chiffrés, ou diffusez-les de manière sécurisée vers vos solutions SIEM existantes comme Splunk ou Datadog.

---

## See Also

- [Posture de Sécurité Zero-Trust](../../commercial-docs/13-security)
- [Architecture Multi-Tenant d'Entreprise](../../commercial-docs/12-enterprise)

