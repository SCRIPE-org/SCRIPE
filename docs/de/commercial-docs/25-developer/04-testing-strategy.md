# Automatisierte Resilienz & Testing

Eine tiefgehende Analyse der SCRIPE-Testpyramide: Blitzschnelle CQRS-Unit-Assertions, ephemere Docker-Datenbank-Integrationen und unerbittliche Playwright-UI-Automatisierung.

Ein kaskadierender Enterprise-Bug kostet Hunderttausende Dollar durch systemweite Ausfallzeiten. SCRIPE erzwingt eine rücksichtslose, mathematisch wasserdichte Teststrategie. Von isolierten Clean Architecture Logik-Tests bis hin zur destruktiven Headless-Browser-Automatisierung wird jedes einzelne Byte Code vor dem Mergen aggressiv geprüft und zertifiziert.

## Die geschichtete Code-Zertifizierungspyramide

### Step 1: End-To-End Simulation

Full Journey Validierung (UI bis DB)

### Step 2: Ephemere Integration

API Endpunkte & Physisches SQL

### Step 3: Reine Geschäftslogik

Domain + Application Schichten

### Step 4: Statische Codeanalyse

Syntax, Regeln & Typen

## Blitzschnelle isolierte Unit-Ausführung

Durch die strikte Einhaltung der Clean Architecture-Prinzipien bleibt die Geschäftslogik von SCRIPE physisch von HTTP-Kontexten und SQL-Schemata isoliert. Ihr Engineering-Team kann sofort Tausende von xUnit-Testsuiten in nur wenigen Millisekunden gegen Core-Handler und Domain-Entitäten ausführen, was die Entwicklergeschwindigkeit und das Vertrauen in Deployments maximiert.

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

## Ephemere Infrastruktur-Tests

Umfassendes Mocking der Datenbank führt zu gefährlichen False Positives. SCRIPE setzt Testcontainers ein, um reale physische Instanzen von PostgreSQL und Redis spezifisch für jede Test-Suite dynamisch bereitzustellen, auszuführen und zu zerstören. Dies stellt sicher, dass Ihre EF Core-Schemata gegen echte Infrastruktur getestet werden, anstatt gegen fragile In-Memory-Mocks.

- WebApplicationFactory für realistische HTTP-Pipeline-Tests
- TestContainers für Wegwerf-Datenbankinstanzen
- Automatisches Testdaten-Seeding und Cleanup
- Parallele Testausführung mit isolierten Datenbanken
- Authentifizierungs-Simulation mit Test-JWT-Tokens

## Unerbittliche End-To-End Browser-Automatisierung

User Acceptance Testing (UAT) darf sich nicht auf menschliches Versagen verlassen. Wir integrieren Playwright, um Headless-Chromium-Ausführungscluster hochzufahren. Diese Cluster simulieren massive, hochkomplexe Benutzerinteraktionen – führen komplette mandantenfähige Onboarding-Abläufe aus, validieren den Status der React-Komponenten und stellen sicher, dass die Benutzeroberfläche unter aggressiv chaotischen Bedingungen perfekt widerstandsfähig bleibt, bevor manuelle QA sie jemals berührt.

## Mathematische Test-Gewissheit

| Test-Typ | Framework | Abdeckungs-Ziel | Ausführungshäufigkeit |
| --- | --- | --- | --- |
| Unit (Backend) | xUnit + AwesomeAssertions | Domain + Application Schichten | Jeder Commit |
| Unit (Frontend) | Vitest + Testing Library | ViewModels + Utilities | Jeder Commit |
| Integration | WebApplicationFactory | API-Endpunkte + Datenbank | PR Merges |
| E2E | Playwright | Kritische User Flows | Nächtlich / Pre-Release |
| Statische Analyse | ESLint + TypeScript + Roslyn | 100% der Codebasis | Jedes Speichern (Save) |
| Performance | k6 / Artillery | Lasttests von Endpunkten | Pre-Release |

## Kontinuierliche Sicherheits- & Integritäts-Pipelines

Testen ohne absolute Automatisierung ist ein Risiko. Das mitgelieferte Repository wird nativ mit einer massiv parallelisierten GitHub Actions / GitLab CI-Pipeline ausgeliefert. Sie verbarrikadiert aktiv den `main`-Branch und weist physisch jeden Code zurück, der Domänengrenzen verletzt, mathematische Assertions nicht besteht oder Regressionen auslöst.

### Step 1: 1. Sterile Umgebungs-Initialisierung

Absolute Isolierung der Ausführungsumgebung. Bei jedem Pull Request stellt die CI-Pipeline Compiler-Toolchains deterministisch in einem hermetisch abgeriegelten, sterilen Linux-Container wieder her – wodurch 'bei mir funktioniert es'-Ausreden mathematisch ausgerottet werden.

### Step 2: 2. Reine Logik-Validierung

Führen Sie die blitzschnelle xUnit-Suite mit intelligent gemockten Repositories aus. Dies garantiert, dass die CQRS-Geschäftslogik der reinen Application-Schicht in Millisekunden geprüft und zertifiziert wird, ohne eine physische Datenbankverbindung herzustellen.

### Step 3: 3. Ephemere Integrations-Telemetrie

Injizieren Sie temporäre (ephemere) Docker-Datenbanken mithilfe von Testcontainers. Dies garantiert, dass EF Core LINQ-Projektionen, globale Abfragefilter und physische Datenbank-Migrationen fehlerfrei gegen echte SQL-Engines ausgeführt werden, bevor sie sich selbst zerstören.

### Step 4: 4. Automatisierte Cross-Browser-Automatisierung

Lösen Sie massive Playwright-Browser-Cluster aus. Headless-Chromium-Worker missbrauchen unerbittlich die kompilierte Vite + TanStack Router-Benutzeroberfläche und interagieren aggressiv mit jeder React-Komponente, um die End-to-End-Benutzerreise (User Journey) definitiv zu zertifizieren.

> [!TIP]
> Architektonische Direktive: Streben Sie nicht nach Vanity-Metriken. Erzwingen Sie eine Baseline von 100 % Abdeckung für Kern-Domain-Entitäten und CQRS-Handler und nutzen Sie Playwright UI-Cluster, um die Presentation-Oberfläche abzudecken.

---

## See Also

- [Clean Architecture](../../commercial-docs/25-developer)
- [CI/CD & DevOps-Automatisierung](../../commercial-docs/26-integration)

