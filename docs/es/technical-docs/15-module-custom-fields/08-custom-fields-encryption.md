# Gestión de claves criptográficas y cifrado de sobre

Cifrado de sobre multiinquilino de nivel empresarial, rotación del llavero raíz de plataforma, vinculación AAD de texto cifrado y reempaquetado de base de datos sin tiempo de inactividad.

Al almacenar campos personalizados confidenciales o secretos (como identificadores fiscales, tokens biométricos, datos bancarios o autorizaciones de seguridad), SCRIPE aplica cifrado de sobre de grado de hardware. Cada valor está protegido mediante AES-256-GCM con claves criptográficas exclusivas del inquilino derivadas mediante HKDF-SHA256 desde el llavero raíz activo de la plataforma. El texto cifrado no se puede falsificar, no se puede descifrar bajo otro inquilino o entidad y se puede reempaquetar de forma segura entre rotaciones de claves sin tiempo de inactividad.

> [!TIP]
> **Modelo de confianza cero empresarial**
> 
> El cifrado no es una ofuscación cosmética de la base de datos: el texto cifrado está vinculado criptográficamente a su inquilino, entidad y definición de campo mediante datos autenticados adicionales (AAD) de AES-GCM. Si un atacante altera un solo byte o copia el texto cifrado a otro registro, la autenticación falla inmediatamente.

## Arquitectura criptográfica principal

El subsistema de cifrado está estructurado en cinco capas de seguridad resilientes:

### key Llavero raíz multiversión

Clave activa de plataforma para nuevas escrituras junto con un catálogo de claves históricas conservadas para lecturas fluidas sin tiempo de inactividad.

### shield Derivación HKDF por inquilino

Claves secretas aisladas por inquilino derivadas deterministamente mediante HKDF-SHA256 con sal de código de inquilino y etiquetas de aplicación.

### layers Trama binaria Magic Frame v2

Encabezado binario compacto que codifica la versión, el ID de clave de plataforma, la versión de clave del inquilino, un nonce de 96 bits y una etiqueta de autenticación de 128 bits.

### lock Vinculación criptográfica AAD

El texto cifrado está vinculado matemáticamente a TenantId, EntityId y FieldDefinitionId, lo que impide ataques de inyección entre entidades.

### refresh Migración de reempaquetado en vivo en BD

Un worker en segundo plano itera por los registros de la base de datos utilizando lotes basados en cursor para volver a cifrar los datos bajo nuevas claves sin bloquear tablas.

### terminal Operaciones unificadas en CLI y Studio

Herramientas operativas integrales mediante `scripe crypto` y el panel visual para desarrolladores de SCRIPE Studio.

## Derivación de clave dividida de doble sobre

SCRIPE aplica una separación criptográfica de conocimiento cero entre los operadores de la plataforma y los datos de los inquilinos mediante una jerarquía de claves divididas:

| Componente de clave | Almacenamiento y custodia | Responsabilidad criptográfica |
| --- | --- | --- |
| KEK maestro de plataforma | Entorno de host / KMS (`.env`) | Root Key Encryption Key (KEK). Cifra los secretos de inquilinos en reposo. Los operadores no pueden descifrar datos de inquilinos sin su secreto. |
| Secreto criptográfico de inquilino | Base de datos del inquilino (`EncryptedTenantSecret`) | Secreto CSPRNG único de 256 bits generado por inquilino. Almacenado cifrado bajo el KEK de plataforma activo. |
| Clave de cifrado de datos derivada (DEK) | Solo memoria efímera (HKDF) | Derivada en tiempo de ejecución mediante HKDF-SHA256 de la combinación del secreto de inquilino y la clave de plataforma. Nunca se almacena en disco. |
| Etiqueta AAD contextual | Sobre AES-256-GCM | Vincula criptográficamente el texto cifrado a TenantId, EntityId y FieldId, evitando ataques de inyección entre registros. |

> [!NOTE]
> **Aprovisionamiento automático sin fricción**
> 
> Al crear un nuevo inquilino, `ITenantCryptographicProvisioner` aprovisiona automáticamente un secreto de 256 bits envuelto bajo el KEK de plataforma activo. Los inquilinos pueden registrar campos confidenciales de inmediato.

## Especificación de transmisión Magic Frame v2

Los valores cifrados se persisten como tramas binarias compactas codificadas en base64 conformes con la especificación v2:

| Desplazamiento en bytes | Campo de encabezado | Longitud | Propósito criptográfico |
| --- | --- | --- | --- |
| Byte 0 | Version Header | 1 Byte | Byte de versión Magic Frame (0x02 para tramas autenticadas v2). |
| Bytes 1–4 | Platform Key ID | 4 Bytes (UInt32BE) | Entero de 32 bits en formato big-endian que identifica la clave raíz de plataforma en el llavero. |
| Bytes 5–6 | Tenant Key Version | 2 Bytes (UInt16BE) | Entero de 16 bits en formato big-endian que identifica la versión de rotación de clave del inquilino. |
| Bytes 7–18 | AES Initialization Vector (Nonce) | 12 Bytes | Vector de inicialización aleatorio criptográficamente seguro de 96 bits generado por operación de cifrado. |
| Bytes 19–34 | AES-GCM Authentication Tag | 16 Bytes | Etiqueta de autenticación GCM de 128 bits que verifica la integridad del texto cifrado y los datos AAD. |
| Bytes 35+ | Encrypted Ciphertext Payload | Variable | Carga útil del valor de campo cifrada con AES-256-GCM. |

> [!NOTE]
> **Vinculación de datos autenticados adicionales (AAD)**
> 
> Durante el cifrado y descifrado, el motor suministra `tenantId:entityId:fieldDefinitionId` como datos autenticados adicionales (AAD) al cifrador GCM. Esto garantiza que un número de identificación fiscal cifrado de la Empresa A no pueda ser copiado por un administrador malicioso en los registros de la Empresa B, ni transferido a otro campo dentro del mismo registro.

## Ciclo de vida de claves y bloqueo estricto

Las operaciones de claves del inquilino siguen un ciclo de vida estricto y auditable diseñado para evitar fugas sin cifrar:

### Step 1: 1. Bloqueo obligatorio de inicialización

Los administradores no pueden declarar campos personalizados 'Confidencial' o 'Secreto' hasta que se haya inicializado la clave criptográfica del inquilino. El validador de la API aplica esta regla en el servidor.

### Step 2: 2. Rotación de claves sin tiempo de inactividad

La rotación de una clave genera la versión N+1 para nuevas escrituras mientras que la versión N permanece habilitada en el llavero. Los registros históricos se leen de forma instantánea.

### Step 3: 3. Reempaquetado no bloqueante en base de datos

Un worker en segundo plano (`TenantKeyRewrapJob`) analiza los registros en lotes paginados por cursor, descifra utilizando claves históricas y vuelve a cifrar con la versión activa N+1.

### Step 4: 4. Registro de auditoría criptográfica

Cada evento de creación, rotación, revocación de clave y revelación individual de valor de campo se registra de forma inmutable con la identidad del actor, la dirección IP y la marca de tiempo.

## Motor de migración y reempaquetado en vivo

Los conjuntos de datos empresariales a gran escala requieren la migración de claves sin interrupciones del servicio ni bloqueos de tablas:

| Estrategia operativa | Implementación del motor |
| --- | --- |
| Cero bloqueos de tabla | Utiliza paginación por cursor y concurrencia optimista (`RowVersion`) para actualizar filas individuales sin bloqueos de tabla exclusivos. |
| Lotes por cursor configurables | Procesa 500 registros por iteración de bucle, regulando la ejecución para evitar la saturación de E/S en instancias de base de datos de producción. |
| Resistente a fallos e idempotente | Si el proceso se reinicia, el cursor se reanuda desde el último desplazamiento completado. Los registros ya migrados se omiten de forma segura. |
| Métricas y progreso en tiempo real | Informa el recuento de procesados, fallos, rendimiento y porcentaje de finalización al panel de Studio y al portal de administración. |
| Reencapsulamiento de clúster de plataforma | Migración iniciada por SuperAdmin que reencapsula los secretos de todos los inquilinos bajo la nueva clave de plataforma y actualiza valores sin tiempo de inactividad. |

## Interfaces de gestión

Los operadores y desarrolladores cuentan con tres interfaces complementarias para administrar el cifrado:

- Portal de seguridad del inquilino: interfaz web en `/custom-fields/security` para rotación en autoservicio y supervisión del reempaquetado.
- SCRIPE CLI: conjunto completo de herramientas de terminal mediante `scripe crypto status`, `rotate`, `rewrap`, `verify` y `revoke`.
- SCRIPE Studio: panel interactivo visual en `/crypto` con tablas de llaveros y barras de progreso de migración en vivo.

---

## See Also

- [Seguridad a Nivel de Campo](../../technical-docs/15-module-custom-fields)
- [Módulo de Campos Personalizados](../../technical-docs/15-module-custom-fields)
- [Roles y Permisos (RBAC)](../../technical-docs/03-module-identity)

