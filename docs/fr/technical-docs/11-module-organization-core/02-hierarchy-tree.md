# Arborescence organisationnelle multiniveaux

Entités juridiques, unités opérationnelles stratégiques, succursales régionales et complexes sportifs.

Organization Core formalise l architecture de l entreprise à travers 5 échelons opérationnels hiérarchisés.

> [!NOTE]
> **Cloisonnement strict des périmètres**
> 
> Tout enregistrement opérationnel subordonné hérite de l empreinte organisationnelle de son nœud parent.

## Hiérarchie organisationnelle à 5 niveaux

Holding de tête -> Entité juridique -> Unité d affaires -> Direction régionale -> Complexe sportif.

<!-- 5-Tier Organizational Hierarchy Structure -->
```text
Level 1: Legal Entity [Acme Holding Corp, Delaware LLC]
└── Level 2: Branch [Europe Regional Hub - London]
    └── Level 3: Department [Sports & Athletics Facilities]
        └── Level 4: Business Unit [Olympic Stadium Complex]
            └── Level 5: Operational Team [Groundskeeping & Court Prep]
```

## Territorialité fiscale & juridique

Rattachement des entités juridiques aux numéros de TVA, identifiants fiscaux et juridictions commerciales.

## APIs de l arborescence organisationnelle

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/organization-core/branches` | Lister les établissements d une entité juridique | Bearer JWT | `org.branches.view` |
| `POST` | `/api/v1/organization-core/legal-entities` | Consulter la configuration des personnes morales déclarées | Bearer JWT | `org.entities.manage` |

---

## See Also

- [Module Organization Core](../../technical-docs/11-module-organization-core)
- [Gouvernance multi-sites & délégation d autorité](../../technical-docs/11-module-organization-core)

