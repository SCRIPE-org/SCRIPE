# Fundamentos compartidos de idempotencia y búsqueda

Repetición de intenciones de negocio propiedad del módulo y búsqueda multilingüe con autorización.

SCRIPE ofrece primitivas reutilizables de idempotencia y búsqueda. No son propietarias de los datos ni de las políticas de negocio de los módulos; cada contexto delimitado las adopta mediante sus propias capas de aplicación e infraestructura.

## Propiedad y límites de los módulos

El módulo propietario conserva su DbContext, recibos duraderos, filtros de tenant, comprobaciones PBAC y de seguridad a nivel de campo, reglas de funciones y cuotas, y contrato de respuesta. El Core compartido puede normalizar o clasificar valores proporcionados por el llamador, pero no consulta la persistencia de otro módulo ni define las políticas de contactos, duplicados o fusiones de Party.

## Idempotencia en backend

Use una clave estable por intención de negocio. El módulo propietario guarda su recibo junto con la mutación y los efectos requeridos de cuota u outbox en la misma transacción local cuando su implementación ofrece esa garantía. Una clave y solicitud canónica coincidentes pueden reproducir el resultado guardado; una solicitud diferente con la misma clave debe causar conflicto. Vuelva a comprobar el tenant y la autorización actual antes de reproducir. Outbox entrega al menos una vez, por lo que los consumidores duraderos deben procesar de forma idempotente y confirmar un recibo Inbox junto con su efecto.

```text
Intent key K1 + payload A → first request
Retry K1 + payload A → same-intent replay candidate
Retry K1 + payload B → conflict candidate
New business intent → new key K2
```

> [!TIP]
> La clave pertenece a una intención del usuario, no a un intento de red. Verifique el contrato del endpoint, el ámbito y la retención de la clave, y la autorización vigente antes de confiar en una reproducción.

## Ciclo de vida de la intención frontend

Cree la clave de idempotencia al iniciar una intención de negocio y consérvela en los reintentos de esa misma intención sin cambios, incluso si se perdió la respuesta. Un payload modificado o una intención nueva requiere una clave nueva. Los nonces de protección contra repetición son valores de transporte por intento y no reemplazan la clave de negocio estable. El transporte Axios compartido no hace que todos los POST sean seguros para reintentar automáticamente; el llamador debe optar por el contrato de idempotencia del endpoint.

## Búsqueda multilingüe y autorización

Use un perfil de normalización versionado y clases explícitas de coincidencia: exacta, prefijo, tokens o difusa. El perfil 3 elimina las marcas vocálicas árabes y los acentos latinos, pero conserva las marcas combinantes de otros sistemas de escritura. OrganizationCore lee los perfiles 3, 2 y 1, y escribe los perfiles 3 y 2 durante una recarga acotada iniciada por un operador. La similitud difusa ayuda a recuperar candidatos, pero no prueba identidad ni autoriza una fusión. El módulo propietario aplica filtros de tenant, PBAC, seguridad de campos, funciones y cuotas antes de devolver resultados o conteos observables; también limita las páginas y establece un orden determinista. Normalizar teléfono y correo electrónico facilita comparaciones, pero no establece igualdad de identidad.

## Adopción y límites de la evidencia

OrganizationCore es un consumidor verificado para búsquedas de sucursales en PostgreSQL y SQL Server. HRMS es un consumidor verificado para búsquedas limitadas por alias de dominio de correo a través de su ruta HTTP registrada en PostgreSQL. Estos resultados solo prueban lo que cubren sus pruebas. Party mantiene su propiedad independiente: los helpers compartidos y el contrato de transferencia no significan que Party los haya adoptado ni autorizan acceso a su persistencia. La búsqueda de usuarios y administradores de Identity cuenta con evidencia de repositorio/proveedor en PostgreSQL y SQL Server LocalDB. Una prueba HTTP/API específica en PostgreSQL también verifica la búsqueda de un correo almacenado con dominio Unicode mediante su alias ASCII/IDNA y la supresión de resultados y conteo cuando el campo de correo está oculto por FLS (etapas 268 y 290). Oracle sigue sin verificarse en ejecución.

---

## See Also

- [Patrón Outbox](../../technical-docs/23-infrastructure)
- [Directorio de personal y marcos de competencias](../../technical-docs/09-module-hrms)

