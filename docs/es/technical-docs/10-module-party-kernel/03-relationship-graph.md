# Grafo de relaciones y cuentas corporativas B2B

Relaciones jerárquicas, cuentas B2B matriz-filial y tutelas familiares.

El grafo de relaciones enlaza partes mediante conexiones dirigidas: empleador/empleado, tutor/menor, patrocinador/equipo.

> [!TIP]
> **Topología de cuentas basada en grafos**
> 
> Los registros bidireccionales permiten facturación corporativa B2B compleja y gestión agrupada familiar.

## Arquitectura de relaciones dirigidas

Relaciones tipadas con vigencia temporal, permisos de rol e indicadores de delegación de facturación.

## Cuentas B2B y facturación corporativa unificada

Vinculación de deportistas y trabajadores a cuentas de empresa para facturación mensual consolidada.

## APIs del grafo de relaciones

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/relationships` | Consultar relaciones activas para una parte determinada | Bearer JWT | `parties.relationships.view` |
| `POST` | `/api/v1/party-kernel/relationships` | Crear nueva relación entre dos partes | Bearer JWT | `parties.relationships.manage` |

---

## See Also

- [Módulo Party Kernel](../../technical-docs/10-module-party-kernel)
- [Modelo polimórfico de partes y gestión de contactos](../../technical-docs/10-module-party-kernel)

