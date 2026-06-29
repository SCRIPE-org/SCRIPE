# Multitenencia Empresarial (Multi-Tenancy)

Multitenencia empresarial de grado militar con estricto aislamiento a nivel de fila, herencia jerárquica infinita y anulaciones masivas de configuración por inquilino.

SCRIPE fue diseñado para la escala B2B. Proporciona una verdadera arquitectura multitenencia jerárquica que le permite alojar con confianza a clientes de Fortune 500 dentro del mismo despliegue global, al tiempo que garantiza un aislamiento criptográfico absoluto.

## Aislamiento Matemáticamente Demostrable

Abandonamos el arriesgado enfoque de 'base de datos compartida y eliminación suave'. SCRIPE implementa una estricta multitenencia de nivel de fila basada en discriminadores, aplicada físicamente por los filtros de consulta globales de Entity Framework. Literalmente, los desarrolladores no pueden consultar los datos de otro inquilino, eliminando la clase más devastadora de vulnerabilidades SaaS.

<!-- Hierarchical Multi-Tenancy Model -->
```text
┌──────────────────────────────────────────────────┐
│               Root Tenant (Platform)             │
│                                                  │
│  ┌────────────────┐    ┌────────────────┐       │
│  │  Enterprise A  │    │  Enterprise B  │       │
│  │   (Parent)     │    │   (Parent)     │       │
│  │                │    │                │       │
│  │ ┌──────┐ ┌────┐│    │ ┌──────┐       │       │
│  │ │Dept 1│ │D. 2││    │ │Branch│       │       │
│  │ │(child)│ │    ││    │ │  1   │       │       │
│  │ └──────┘ └────┘│    │ └──────┘       │       │
│  └────────────────┘    └────────────────┘       │
└──────────────────────────────────────────────────┘
```

## La Garantía de Aislamiento

| Isolation Aspect | Implementation | Guarantee |
| --- | --- | --- |
| Data isolation | Row-level tenant filtering via global query filters | Zero cross-tenant data leakage |
| Storage isolation | Tenant-scoped file paths and blob containers | Files inaccessible across tenants |
| Cache isolation | Tenant-prefixed cache keys | Cache entries never cross tenants |
| Session isolation | JWT claims include TenantId | API requests scoped to tenant |
| Audit isolation | All audit entries tagged with TenantId | Tenant-specific audit trails |
| Menu isolation | Per-tenant menu overrides via MenuOverrideResolver | Unique navigation per tenant |

## Anulaciones Autónomas de Inquilinos

La multitenencia va mucho más allá de la segregación de datos. Cada inquilino en el sistema funciona como una aplicación virtual autónoma. Pueden definir de forma independiente los valores predeterminados del idioma, las banderas de características (feature flags), los temas de la interfaz de usuario y las suscripciones de webhooks sin afectar al clúster global.

### globe Identidad de Marca Blanca Profunda

Los inquilinos pueden inyectar variables CSS personalizadas, activos de marca y dominios de correo electrónico de forma transparente.

### shield Criptografía Específica del Inquilino

Permita a los inquilinos dictar sus propias complejidades de contraseñas, tiempos de vida de JWT y requisitos de MFA.

### zap Conmutadores de Características (Feature Toggles) Dinámicos

Habilite o deshabilite granularmente módulos de plataforma específicos de manera estricta por inquilino.

### key Gestión de Planes Basada en Ediciones

Asigne inquilinos a ediciones (planes) a través del módulo de Derechos, con sobreescrituras de funciones por inquilino, gestión del ciclo de vida de la suscripción y aplicación automática de cuotas.

## Marca Blanca (White-Labeling) Sin Fricciones

Ofrezca una experiencia premium y personalizada. Nuestra arquitectura permite que cada ruta, plantilla de correo electrónico y componente de React se adapte sin problemas a los requisitos específicos de la marca del inquilino autenticado en ese momento.

- Custom logo and branding per tenant
- Custom color schemes and themes
- Custom domain mapping (tenant-specific URLs)
- Tenant-specific email templates and branding
- Custom login page branding
- Tenant-specific notification templates

## Plano de Control Jerárquico

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/tenants` | [List all tenants] | Required | `Tenants.View` |
| `POST` | `/api/tenants` | [Create new tenant] | Required | `Tenants.Create` |
| `PUT` | `/api/tenants/{id}` | [Update tenant settings] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/activate` | [Activate tenant] | Required | `Tenants.Update` |
| `POST` | `/api/tenants/{id}/deactivate` | [Deactivate tenant] | Required | `Tenants.Update` |

## Gestión de Dominios Personalizados

Cada inquilino recibe automáticamente un subdominio de marca al crearse (ej. acme.yourplatform.com), y puede agregar dominios personalizados ilimitados (ej. app.acme.com) con verificación completa de propiedad DNS. Todo el sistema de dominios está impulsado puramente por configuración — cambiar el dominio de la plataforma, el destino CNAME y el prefijo de verificación requiere cero cambios de código.

### globe Subdominios Auto-Generados

Cada inquilino recibe instantáneamente un subdominio de marca ({code}.{PlatformDomain}) al crearse — siempre verificado, siempre activo, sin configuración manual requerida.

### link Mapeo de Dominios Personalizados

Los inquilinos pueden traer sus propios dominios (ej. app.acme.com) para una experiencia de marca blanca completa. Los dominios personalizados se agregan vía API o el panel de administración.

### shield Verificación de Propiedad DNS

Verificación criptográfica de propiedad de dominio mediante registros DNS CNAME y TXT. Los tokens de verificación a prueba de manipulaciones aseguran que ningún dominio pueda ser secuestrado.

### settings Configuración Sin Código

Todo el sistema de dominios está impulsado por appsettings.json — dominio de plataforma, destino CNAME, prefijo de verificación y formato de token. Sin necesidad de recompilación.

### zap Selección de Dominio Primario

Los administradores pueden designar cualquier dominio verificado como primario. El dominio primario se usa para URLs canónicas, marca de correo electrónico y resolución de redirección OAuth.

### key Rebranding Instantáneo de Plataforma

Cambie la marca de toda la plataforma cambiando 4 valores de configuración. Todos los inquilinos existentes, instrucciones DNS y tokens de verificación se adaptan automáticamente.

### Arquitectura de Dominios de Marca Blanca Empresarial

El sistema de dominios personalizados permite un verdadero white-labeling B2B donde los clientes de su plataforma presentan su producto SaaS bajo su propio dominio de marca. El panel de administración proporciona instrucciones guiadas de configuración DNS con acciones de copiar al portapapeles, y el flujo de verificación es autoservicio — sin tickets de soporte requeridos.

**Custom Domain Setup**

```mermaid
graph TD
    add["Tenant Admin adds custom domain"]
    verify(["DNS Verification (CNAME + TXT)"])
    active(["Domain Active & Verified ✓"])
    primary(["Set as Primary Domain"])
    add --> verify
    verify --> active
    active --> primary
```

### API de Gestión de Dominios

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/tenants/{id}/domains` | [List all tenant domains with DNS config metadata] | Required | `Tenants.View` |
| `POST` | `/api/v1/tenants/{id}/domains` | [Add custom domain with auto verification token] | Required | `Tenants.Update` |
| `POST` | `/api/v1/tenants/{id}/domains/{domainId}/verify` | [Trigger DNS verification check] | Required | `Tenants.Update` |
| `PUT` | `/api/v1/tenants/{id}/domains/{domainId}/set-primary` | [Set domain as primary for the tenant] | Required | `Tenants.Update` |
| `DELETE` | `/api/v1/tenants/{id}/domains/{domainId}` | [Remove custom domain (auto domains protected)] | Required | `Tenants.Update` |

> [!TIP]
> Superpoder SaaS B2B: Sus clientes empresariales pueden traer sus propios dominios personalizados, establecerlos como primarios y presentar su plataforma a sus usuarios finales bajo su propia marca corporativa — todo autoservicio desde el panel de administración.

---

## See Also

- [Control de Acceso Granular](../../commercial-docs/12-enterprise)
- [Motor de Auditoría y Cumplimiento](../../commercial-docs/12-enterprise)

