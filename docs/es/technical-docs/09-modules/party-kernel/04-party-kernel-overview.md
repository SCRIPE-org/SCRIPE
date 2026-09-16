# Módulo Party Kernel

El directorio comercial central que gestiona personas, organizaciones, puntos de contacto, relaciones y candidatos para fusión de datos.

El módulo Party Kernel es el registro principal para las entidades comerciales. Realiza el seguimiento de personas y organizaciones, sus detalles de contacto y relaciones.

> [!NOTE]
> **Principio de Diseño**
> 
> Party Kernel utiliza un esquema neutral que representa a todos los actores comerciales (Clientes, Tutores, Personal) como Partes genéricas.

## ¿Qué es Party Kernel?

Forma la base de CRM y facturación.

### Users2 Partes Genéricas

Representación uniforme de personas físicas y entidades legales.

### GitMerge Deduplicación de Datos

Identifica registros duplicados y facilita su fusión limpia.

## Modelo de Datos

Rige entidades como Party, PartyPerson, PartyOrganization, PartyRole, PartyRelationship y ContactPoint.

## Permisos

Protegido por party.view, party.create, party.update y party.delete.

---

## See Also

- [Módulo HRMS](../../technical-docs/09-modules/hrms)
- [Módulo Organization Core](../../technical-docs/09-modules/organization-core)

