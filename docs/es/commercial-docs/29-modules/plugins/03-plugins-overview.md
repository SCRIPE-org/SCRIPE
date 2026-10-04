# Plataforma de Plugins y Ecosistema

Extensibilidad de nivel empresarial: plugins en proceso para máximo rendimiento o plugins aislados en sandbox para el marketplace.

El sistema de plugins de SCRIPE ofrece escalabilidad ilimitada sin poner en riesgo la seguridad ni el núcleo de la plataforma.

## Valor Estratégico

### puzzle Extensibilidad Ilimitada

Añada nuevas capacidades — integraciones con CRM, asistentes de IA, paneles especializados — sin modificar el código fuente base.

### shield-check Aislamiento Seguro en Sandbox

Los plugins Tier 2 operan de forma aislada a través de un gateway REST protegido sin acceso directo a las bases de datos.

### store Preparado para Marketplace

Catálogo integrado, flujos de instalación y desinstalación, y control de permisos para desarrolladores y socios.

### zap Integración Rápida

Incorpore elementos de menú, pantallas de configuración y tareas en segundo plano con un SDK estandarizado.

### bar-chart Registros de Ejecución Detallados

Auditoría completa de cada llamada API con latencia, código de estado y contexto de inquilino para un diagnóstico inmediato.

### globe Multilingüe y Soporte RTL

Propagación automática del idioma activo, dirección del texto (LTR/RTL) y paleta de colores a todas las interfaces de los plugins.

## Comparativa Tier 1 frente a Tier 2

Tier 1 para extensiones certificadas de alto rendimiento; Tier 2 para plugins comunitarios y de terceros.

| Tier 1 — Certificado y en Proceso | Tier 2 — Marketplace en Sandbox |
| --- | --- |
| ✅ Ejecución en el mismo proceso — latencia ultrabaja inferior a 1 milisegundo | ✅ Completamente aislado — sin acceso a secretos del sistema anfitrión |
| ✅ Acceso total a inyección de dependencias, Entity Framework y eventos de dominio | ✅ Límite de peticiones (60 llamadas/minuto por instalación) |
| ✅ Integración de interfaz mediante Module Federation | ✅ Incrustación en iframe seguro con SDK tipado basado en postMessage |
| ✅ Implementa el contrato de ciclo de vida IPluginStartup | ✅ Almacén de datos clave-valor independiente por inquilino e instalación |

## Beneficios por Rol

El ecosistema de plugins genera valor tangible para todos los actores de la plataforma.

| Rol | Beneficio |
| --- | --- |
| Operador de la Plataforma | Incorpore nuevas funciones sin desplegar el núcleo y monetice mediante el marketplace. |
| Administrador de Inquilino | Active herramientas personalizadas para su club o instalación en cuestión de minutos. |
| Desarrolladores y Socios | Publique y comercialice soluciones en una plataforma sólida y orientada al futuro. |
| Ingeniero del Núcleo | Mantenga el núcleo limpio delegando requisitos específicos en contratos modulares. |

## Arquitectura de Seguridad

Seguridad por diseño: cifrado de claves, validación de orígenes y aislamiento estricto de datos entre inquilinos.

> [!NOTE]
> **Protección por Defecto**
> 
> Los plugins nunca acceden directamente a datos de otros inquilinos; las claves API se guardan como hashes SHA-256.

