# Resiliencia y Pruebas Automatizadas

Un análisis profundo de la pirámide de pruebas de SCRIPE: Aserciones unitarias CQRS ultrarrápidas, integraciones efímeras de bases de datos Docker y automatización de interfaz de usuario (UI) implacable con Playwright.

Un error empresarial en cascada cuesta cientos de miles de dólares en tiempo de inactividad sistémico. SCRIPE impone una estrategia de pruebas despiadada y matemáticamente hermética. Desde pruebas lógicas de Arquitectura Limpia aisladas hasta automatización de navegadores destructiva, cada byte de código se analiza y certifica agresivamente antes de fusionarse (merge).

## La Pirámide Estratificada de Certificación de Código

### Step 1: Simulación de Extremo a Extremo (E2E)

Validación Viaje Completo (Desde UI hasta DB)

### Step 2: Integración Efímera

Endpoints API y SQL Físico

### Step 3: Lógica de Negocio Pura

Dominio + Capas de Aplicación

### Step 4: Análisis de Código Estático

Sintaxis, Reglas y Tipos

## Ejecución Unitaria Aislada Ultrarrápida

Al adherirse rigurosamente a los principios de Arquitectura Limpia, la lógica comercial de SCRIPE permanece físicamente aislada de los contextos HTTP y esquemas SQL. Su equipo de ingeniería puede ejecutar instantáneamente miles de conjuntos de pruebas xUnit contra Manejadores (Handlers) principales y Entidades de Dominio en solo milisegundos, maximizando la velocidad del desarrollador y la confianza en la implementación.

<!-- Example Unit Test -->
```csharp
[Fact]
public async Task Authenticate_WithValidCredentials_ReturnsCryptographicTokenAndTriggersAudit()
{
    // Arrange
    var command = new AuthenticateTenantCommand("admin@enterprise.com", "S3cureP@ssword!");
    var handler = new AuthenticateTenantCommandHandler(
        _mockTenantRepository.Object, 
        _mockTokenGenerator.Object,
        _mockAuditLogger.Object
    );

    // Act
    var result = await handler.Handle(command, CancellationToken.None);

    // Assert
    result.IsSuccess.Should().BeTrue();
    result.Value.AccessToken.Should().NotBeNullOrWhiteSpace();
    
    // Mathematically certify that the Audit Trail was instantly invoked
    _mockAuditLogger.Verify(a => a.LogSecurityEventAsync(
        It.Is<SecurityEvent>(e => e.Type == SecurityEventType.TenantLoginSuccess)
    ), Times.Once);
}
```

## Pruebas de Infraestructura Efímera

Simular (Mocking) extensamente la base de datos conduce a falsos positivos peligrosos. SCRIPE implementa Testcontainers para aprovisionar, ejecutar y destruir dinámicamente instancias físicas reales de PostgreSQL y Redis específicamente para cada conjunto de pruebas. Esto garantiza que sus esquemas de EF Core se prueben en un entorno de infraestructura verdadera en lugar de simulaciones en memoria frágiles.

- WebApplicationFactory para pruebas de canalización HTTP realistas
- TestContainers para instancias de bases de datos desechables
- Siembra (seeding) de datos de prueba y limpieza automáticas
- Ejecución de pruebas en paralelo con bases de datos aisladas
- Simulación de autenticación con tokens JWT de prueba

## Automatización de Navegador (E2E) Implacable

Las Pruebas de Aceptación del Usuario (UAT) no deben depender del error humano. Integramos Playwright para poner en marcha clústeres de ejecución Chromium 'headless'. Estos clústeres simulan interacciones de usuario masivas y altamente complejas: ejecutan flujos completos de inducción de múltiples inquilinos, validan el estado de los componentes de React y garantizan que la interfaz de usuario se mantenga perfectamente resistente en condiciones agresivas y caóticas antes de que el equipo de control de calidad (QA) manual la toque.

## Certeza Matemática en las Pruebas

| Tipo de Prueba | Framework | Objetivo de Cobertura | Frecuencia de Ejecución |
| --- | --- | --- | --- |
| Unitaria (Backend) | xUnit + AwesomeAssertions | Capas Dominio + Aplicación | Cada commit |
| Unitaria (Frontend) | Vitest + Testing Library | ViewModels + utilidades | Cada commit |
| Integración | WebApplicationFactory | Endpoints API + base de datos | Fusiones de PRs (Merges) |
| E2E | Playwright | Flujos de usuario críticos | Nocturno / pre-release |
| Análisis Estático | ESLint + TypeScript + Roslyn | 100% de la base de código | Cada vez que se guarda |
| Rendimiento | k6 / Artillery | Pruebas de carga a endpoints | Pre-release |

## Canalizaciones Continuas de Seguridad e Integridad

Probar sin una automatización absoluta es una responsabilidad (liability). El repositorio incluido viene de forma nativa con una canalización masivamente paralelizada de GitHub Actions / GitLab CI. Esta levanta activamente una barricada en la rama `main`, rechazando físicamente cualquier código que viole los límites del dominio, falle las aserciones matemáticas o desencadene una regresión.

### Step 1: 1. Inicialización de Entorno Estéril

Aislamiento absoluto del entorno de ejecución. Con cada Pull Request, la canalización de CI (Integración Continua) restaura de forma determinista las cadenas de herramientas de los compiladores dentro de un contenedor Linux herméticamente sellado y estéril, asegurando que las excusas de 'funciona en mi máquina' se erradiquen matemáticamente.

### Step 2: 2. Validación Lógica Pura

Ejecute el conjunto xUnit increíblemente rápido utilizando repositorios simulados (mocked) de forma inteligente. Esto garantiza que la lógica empresarial CQRS pura de la capa de Aplicación sea analizada y certificada en milisegundos sin establecer una conexión física a la base de datos.

### Step 3: 3. Telemetría de Integración Efímera

Inyecte bases de datos Docker efímeras utilizando Testcontainers. Esto garantiza que las proyecciones LINQ de EF Core, los filtros de consulta globales y las migraciones físicas de bases de datos se ejecuten sin problemas contra motores SQL reales antes de que se autodestruyan.

### Step 4: 4. Automatización Cruzada entre Navegadores

Active clústeres masivos de navegadores Playwright. Los trabajadores de Chromium (headless - sin interfaz gráfica) abusan implacablemente de la interfaz compilada de Vite + TanStack Router, interactuando agresivamente con cada componente de React para certificar de forma definitiva el viaje (journey) del usuario de extremo a extremo.

> [!TIP]
> Directiva Arquitectónica: No apunte a métricas de vanidad. Aplique una línea base absoluta de cobertura del 100% para las Entidades de Dominio principales y los Manejadores CQRS, utilizando clústeres de UI Playwright para cubrir la superficie de Presentación.

---

## See Also

- [Arquitectura Limpia](../../commercial-docs/25-developer)
- [Automatización de CI/CD y DevOps](../../commercial-docs/26-integration)

