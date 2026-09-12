# Módulo Organization Core

Define la jerarquía física y legal de los inquilinos, incluyendo unidades de negocio, sucursales, sitios y departamentos.

Organization Core modela el organigrama y la topología de las instalaciones.

> [!NOTE]
> **Principio de Diseño**
> 
> La estructura organizativa es jerárquica, permitiendo relaciones padre-hijo para sucursales regionales y sitios.

## ¿Qué es Organization Core?

Estructura dónde y cómo se llevan a cabo los negocios.

### Building2 Jerarquía Organizativa

Anidamiento flexible de entidades legales, sucursales regionales, sitios y departamentos.

### Network Referencias Estables

Los IDs de organización estables son referenciados por los módulos de programación, reservas y academia.

## Modelo de Datos

Rige entidades como BusinessUnit, Branch, Site y Department.

## Permisos

Administrado mediante organization.view, organization.create, organization.update y organization.delete.

---

## See Also

- [Módulo HRMS](../../technical-docs/09-modules/hrms)
- [Módulo Party Kernel](../../technical-docs/09-modules/party-kernel)

