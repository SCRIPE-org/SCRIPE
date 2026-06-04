# Sistema de complementos

Extensibilidad empresarial: instale complementos internos certificados o complementos de marketplace aislados con gestión completa del ciclo de vida.

El sistema de complementos de SCRIPE le brinda una extensibilidad infinita sin comprometer la seguridad. Los equipos de la plataforma pueden publicar complementos certificados de Nivel 1 que se ejecutan en el proceso con acceso completo a la infraestructura. Los proveedores externos pueden publicar complementos de Nivel 2 que se ejecutan en un entorno seguro (sandbox), aislados de sus datos principales, con límite de tasa de solicitudes y auditados.

## Valor de negocio

### puzzle Extensibilidad infinita

Extenda SCRIPE con cualquier capacidad (integraciones CRM, asistentes de IA, paneles de análisis) sin bifurcar la base de código principal.

### shield-check Sandbox seguro

Los complementos de Nivel 2 están aislados en una pasarela REST. No pueden acceder a su base de datos, servicios internos u otros inquilinos.

### store Listo para el marketplace

Catálogo de complementos integrado, ciclo de vida de instalación/desinstalación y flujo de consentimiento listos para un marketplace comercial.

### zap Integración rápida

Los complementos pueden inyectar elementos de navegación, interfaces de usuario de configuración y servicios backend sin cambios en la aplicación host.

### bar-chart Auditabilidad completa

Cada llamada a la API realizada por un complemento de Nivel 2 se registra con el endpoint, la duración, el código de estado y la marca de tiempo.

### globe Listo para RTL e i18n

El SDK del complemento empuja automáticamente la dirección del idioma del host (LTR/RTL) y el color de acento a todos los iframes del complemento.

## Nivel 1 frente a Nivel 2

Elija el nivel adecuado para cada caso de uso. Nivel 1 para sus propios complementos certificados; Nivel 2 para integraciones de marketplace de terceros.

| Nivel 1 — Certificado | Nivel 2 — Marketplace |
| --- | --- |
| ✅ En proceso: cero sobrecarga de red | ✅ Aislado: no puede acceder a los detalles internos del host |
| ✅ Acceso completo a DI, base de datos y eventos | ✅ Límite de tasa (60 peticiones/min por instalación) |
| ✅ Frontend de federación de módulos (paquete React compartido) | ✅ Frontend de iframe con SDK postMessage |
| ✅ Contrato IPluginStartup para un registro limpio | ✅ Almacenamiento aislado de datos clave-valor por instalación |

## Quién se beneficia

El sistema de complementos crea valor para cada parte interesada en el ecosistema SCRIPE.

| Rol | Beneficio |
| --- | --- |
| Operador de plataforma | Extienda la plataforma sin modificar el núcleo. Publique complementos certificados de Nivel 1 para su equipo. |
| Administrador de inquilino | Instale y configure complementos del marketplace en minutos. Controle qué complementos están activos para su equipo. |
| Proveedor externo | Publique su producto como un complemento de Nivel 2. Obtenga distribución, gestión del ciclo de vida y eventos de webhook de forma gratuita. |
| Desarrollador de plataforma | Construya complementos con contratos claros: IPluginStartup para Nivel 1, SDK postMessage para Nivel 2. Sin ganchos no documentados. |

## Arquitectura de seguridad

El sistema de complementos impone límites de seguridad estrictos en cada capa: validación de origen, hash de claves de API, aislamiento de inquilinos y limitación de tasa.

> [!NOTE]
> **Seguridad por defecto**
> 
> Los complementos de Nivel 2 nunca tocan su base de datos. Todas las claves de API se almacenan como hashes SHA-256. El atributo sandbox del iframe evita la inyección de scripts. La validación de origen en cada postMessage evita la suplantación de identidad.

