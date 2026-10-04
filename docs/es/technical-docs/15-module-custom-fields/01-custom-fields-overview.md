# Módulo de Campos Personalizados

Definiciones de campos personalizados configurables por inquilino, adjuntas a cualquier tipo de entidad registrado mediante una clave estable — sin cambios de esquema, sin acoplamiento entre módulos.

El módulo de Campos Personalizados permite que cada inquilino amplíe los registros de la plataforma con sus propios campos tipados — por ejemplo, una «talla de camiseta» en una persona o un «pie preferido» en un jugador — sin ninguna migración de base de datos ni cambio de código. Las definiciones de campo están delimitadas por inquilino y se adjuntan a una entidad anfitriona a través del Registro de Tipos de Entidad, compartido entre módulos, en lugar de una clave foránea, de modo que el módulo nunca se acopla al esquema de otro módulo.

> [!NOTE]
> **Principio de Diseño**
> 
> Los campos personalizados se adjuntan mediante una clave de tipo de entidad estable (p. ej., "party.person"), validada contra el Registro de Tipos de Entidad, no mediante una clave foránea de base de datos. Esto mantiene el módulo completamente desacoplado y seguro para evolucionar de forma independiente.

## ¿Qué son los Campos Personalizados?

Un campo personalizado es una extensión definida por el inquilino sobre una entidad existente. Cada definición lleva una clave de máquina (única por inquilino y tipo de entidad), etiquetas bilingües, un tipo de valor, un indicador opcional de obligatoriedad, una lista opcional de opciones permitidas para campos de selección y un orden de clasificación. Los valores se almacenan tipados en lugar de en un bloque JSON sin tipo.

### FormInput Delimitado por Inquilino

Cada definición pertenece a un inquilino y está aislada mediante el filtro de consulta global de inquilino. Se admiten definiciones a nivel de sistema (compartidas) para los operadores de la plataforma.

### Link Vinculación Validada por Registro

Los campos se adjuntan a una entidad anfitriona mediante su clave de tipo de entidad canónica, validada contra el Registro de Tipos de Entidad compartido entre módulos — nunca mediante una clave foránea.

### Type Valores Tipados

Cada campo declara uno de veintidós tipos de valor — desde texto plano y números hasta referencias, un archivo o imagen cargados, y texto enriquecido con formato — evitando un bloque de metadatos sin tipo y permitiendo una validación adecuada.

### ShieldCheck Claves Inmutables

La clave de tipo de entidad y la clave de máquina son inmutables tras la creación, de modo que los valores ya almacenados permanecen direccionables; solo pueden editarse los metadatos de visualización y comportamiento.

## Tipos de Valor

Se admiten veintidós tipos de valor de extremo a extremo — consulte la página «Tipos de Valor» de la documentación del operador para ver la lista completa. Los campos de Selección y Selección Múltiple llevan una lista de opciones permitidas separadas por saltos de línea; los demás tipos no deben llevar opciones. La API impone esto tanto en la creación como en la actualización.

## Modelo de Datos

Un CustomField lleva: EntityTypeKey (registrado), Key (clave de máquina, única por inquilino + tipo de entidad), LabelEn / LabelAr, ValueType, IsRequired, Options (solo Selección), SortOrder e IsActive. La unicidad se aplica por (TenantId, EntityTypeKey, Key).

## Aislamiento de Inquilino

Las lecturas se ejecutan bajo el filtro global de inquilino del módulo, de modo que un inquilino solo ve sus propias definiciones más las compartidas a nivel de sistema. La creación marca automáticamente el inquilino actual. La actualización y la eliminación imponen una comprobación de propiedad, de modo que un administrador de inquilino nunca pueda modificar o eliminar una definición compartida o de otro inquilino.

> [!WARNING]
> **Campos a Nivel de Sistema**
> 
> Las definiciones sin inquilino se tratan como compartidas/globales y son visibles para todos los inquilinos. Solo los principales del sistema (sin contexto de inquilino) pueden modificarlas o eliminarlas; los administradores delimitados por inquilino son bloqueados por la comprobación de propiedad.

## Permisos

El módulo posee el recurso custom-fields con las acciones CRUD estándar: custom-fields.view, custom-fields.create, custom-fields.update y custom-fields.delete.

---

## See Also

- [Colaboración Intermódulos en Detalle](../../architecture/cross-module-collaboration)
- [Multitenencia (Multi-Tenancy)](../../technical-docs/03-module-identity)

