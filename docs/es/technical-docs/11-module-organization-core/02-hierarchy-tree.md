# Árbol de organización multinivel

Entidades legales, unidades estratégicas de negocio, sedes regionales y campus deportivos.

Organization Core define la estructura maestra de la empresa en 5 niveles operativos jerárquicos.

> [!NOTE]
> **Aislamiento estricto de ámbito**
> 
> Cada registro operativo descendente hereda los límites organizacionales de su nodo superior.

## Jerarquía organizativa de 5 niveles

Holding corporativo -> Entidad legal -> Unidad de negocio -> Sede regional -> Campus físico.

<!-- 5-Tier Organizational Hierarchy Structure -->
```text
Level 1: Legal Entity [Acme Holding Corp, Delaware LLC]
└── Level 2: Branch [Europe Regional Hub - London]
    └── Level 3: Department [Sports & Athletics Facilities]
        └── Level 4: Business Unit [Olympic Stadium Complex]
            └── Level 5: Operational Team [Groundskeeping & Court Prep]
```

## Delimitación fiscal y territorial

Vinculación de entidades legales con identificaciones fiscales, regímenes de IVA y jurisdicciones mercantiles.

## APIs del árbol organizativo

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/organization-core/branches` | Listar sucursales operativas dentro de una entidad legal | Bearer JWT | `org.branches.view` |
| `POST` | `/api/v1/organization-core/legal-entities` | Consultar configuraciones de entidades legales societarias | Bearer JWT | `org.entities.manage` |

---

## See Also

- [Módulo Organization Core](../../technical-docs/11-module-organization-core)
- [Gobernanza y delegación entre sucursales](../../technical-docs/11-module-organization-core)

