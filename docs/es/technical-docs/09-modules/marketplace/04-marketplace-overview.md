# Resumen del Mercado

Resumen del sistema de extensiones y aplicaciones de SCRIPE.

El módulo de Mercado permite a los inquilinos descubrir, instalar y comprar integraciones y extensiones de terceros. También proporciona un portal para desarrolladores para la configuración del perfil, el envío de aplicaciones, los ciclos de revisión y el procesamiento de pagos.

> [!NOTE]
> **Aislamiento de Inquilinos**
> 
> Aunque el catálogo de aplicaciones se comparte globalmente, las instalaciones, configuraciones y compras están estrictamente aisladas a nivel de inquilino.

## Capacidades Clave

El motor del mercado gestiona el catálogo, el registro de desarrolladores, las revisiones y el procesamiento de pagos.

### ShoppingBag Catálogo de Apps

Busque, navegue y filtre integraciones listadas globalmente.

### Send Envíos de Apps

Registro de desarrolladores, creación de perfiles y ciclo de vida de los envíos.

### CreditCard Ingresos y Pagos

Definición de precios, sesiones de pago y procesamiento de pagos por lotes.

### Star Revisiones y Calificaciones

Comentarios de los inquilinos, calificaciones y respuestas de los desarrolladores.

## Arquitectura de Submódulos

El módulo de Mercado consta de varios submódulos que se comunican entre sí y con el sistema de derechos.

```mermaid
graph TD
    catalog["Listados de Apps y Catálogo"]
    %% catalog: Gestiona los detalles globales de las aplicaciones, etiquetas y categorías.
    submissions["Ciclo de vida del Envío"]
    %% submissions: Gestiona las pruebas en el entorno de pruebas, versiones y cambios de estado.
    financials["Compensación Financiera"]
    %% financials: Calcula las comisiones de la plataforma, saldos de desarrolladores y transferencias.
    reviews["Revisiones y Calificaciones"]
    %% reviews: Gestiona las opiniones de los usuarios, reportes y respuestas de desarrolladores.
    entitlements["Control de Derechos"]
    %% entitlements: Valida los límites de la edición del inquilino y licencias durante la instalación.
    submissions -->|"Publica aplicaciones aprobadas"| catalog
    catalog -->|"Procesa pagos"| financials
    catalog -->|"Califica aplicaciones"| reviews
    entitlements -->|"Verifica cuotas"| catalog
```

## Arquitectura del Backend

El mercado se apoya en un DbContext dedicado y entidades específicas.

<!-- MarketplaceDbContext.cs -->
<!-- highlight lines: 3, 9, 10, 14, 15 -->
```csharp
public class MarketplaceDbContext : DbContext
{
    public DbSet<AppListing> AppListings { get; set; }
    public DbSet<AppCategory> AppCategories { get; set; }
    public DbSet<AppCategoryMapping> AppCategoryMappings { get; set; }
    public DbSet<AppPricing> AppPricings { get; set; }
    public DbSet<AppPurchase> AppPurchases { get; set; }
    public DbSet<AppScreenshot> AppScreenshots { get; set; }
    public DbSet<AppSubmission> AppSubmissions { get; set; }
    public DbSet<AppReview> AppReviews { get; set; }
    public DbSet<AppReviewReply> AppReviewReplies { get; set; }
    public DbSet<AppReviewTask> AppReviewTasks { get; set; }
    public DbSet<AppInstallCount> AppInstallCounts { get; set; }
    public DbSet<DeveloperProfile> DeveloperProfiles { get; set; }
    public DbSet<DeveloperPayout> DeveloperPayouts { get; set; }
}
```

### Comandos y Consultas CQRS

El módulo utiliza comandos y consultas estándar para todas las operaciones.

| Tipo | Solicitud AstraFlow | Descripción del proceso |
| --- | --- | --- |
| Command | CreateDeveloperProfileCommand | Registra un perfil de desarrollador con los detalles de la empresa |
| Command | SubmitAppListingCommand | Envía un listado de aplicación para revisión en el entorno de pruebas |
| Command | PurchaseAppCommand | Inicia el pago para integraciones pagadas |
| Command | SubmitAppReviewCommand | Envía calificación y comentario para una aplicación |
| Query | GetAppCatalogQuery | Obtiene listados del catálogo paginados y filtrados |
| Query | GetAppDetailsQuery | Obtiene detalles y comentarios de la aplicación |
| Query | GetDeveloperEarningsQuery | Calcula los saldos pendientes y el historial del desarrollador |

---

## See Also

- [Catálogo de Apps](../../technical-docs/09-modules/marketplace)
- [Envíos de Apps](../../technical-docs/09-modules/marketplace)
- [Finanzas del Mercado](../../technical-docs/09-modules/marketplace)
- [Trabajos en Segundo Plano (Background Jobs)](../../technical-docs/07-infrastructure)

