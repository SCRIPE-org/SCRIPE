# Hochleistungsfähiges deterministisches Tooling

Steigern Sie den Engineering-Durchsatz um eine Größenordnung. Die proprietäre SCRIPE-CLI beseitigt architektonische Reibungsverluste, indem sie bei Bedarf deterministisch fehlerfreie Clean-Architecture-Topologien generiert.

SCRIPE ist nicht nur ein Anwendungs-Framework, es ist ein Entwickler-Multiplikator im industriellen Maßstab. Unsere maßgeschneiderte, plattformübergreifende CLI schafft Boilerplate dauerhaft ab. Durch die sofortige Verknüpfung komplexer mehrschichtiger Abhängigkeiten können Ihre Ingenieure sofort von lästiger Vorarbeit zur aggressiven Bereitstellung von Domain-Features übergehen.

## Generatives Lexikon

| Ausführungssyntax | Enterprise-Konzept | Befehlsbeispiel |
| --- | --- | --- |
| Module | Erstellen Sie sofort einen gesamten End-to-End Bounded Context. | pnpm run cli module new HR |
| Entity | Generieren Sie mathematisch fundierte DDD-Entitäten und -Konfigurationen. | pnpm run cli entity new HR Employee |
| Command | Erstellen Sie isolierte CQRS Create/Update/Delete-Mutationshandler. | pnpm run cli command new HR CreateEmployee |
| Query | Architektieren Sie leseoptimierte CQRS-Suchhandler transparent. | pnpm run cli query new HR GetEmployees |
| Migration | Kompilieren Sie autonom abstrakte providerübergreifende Datenbank-Migrationen. | pnpm run cli db migrations add HR Initial |
| Dev | Führen Sie die gesamte lokale containerisierte Mikro-Infrastruktur aus. | pnpm run dev |

## Die deterministische Scaffolding-Engine

Beseitigen Sie architektonischen Verfall an der Quelle. Die SCRIPE-CLI führt deterministisch komplexe Full-Stack-Scaffolding-Operationen durch – vom Kompilieren isolierter Entity Framework-Aggregate bis hin zu akribisch typisierten Vite + TanStack Router Zustand-Stores – in absoluter physischer Übereinstimmung mit strengen Clean-Architecture-Designprinzipien.

### Step 1: 1. Definition des Domain-Ziels

Geben Sie der CLI strikt den Namen des Bounded Context. Sie berechnet sofort die mehrschichtige strukturelle Topologie, die zur Unterbringung der neuen Funktion erforderlich ist.

### Step 2: 2. Handlebars-Ausführungsphase

Die Engine wertet nacheinander 66 eingebettete Handlebars-Layouts aus. Sie analysiert Namespaces, Entitätszuordnungen und React-Komponentenbaumstrukturen dynamisch und ohne menschliches Eingreifen.

### Step 3: 3. Absolute Abhängigkeitsverknüpfung

Jedes generierte C#-Repository und TypeScript-Zod-Schema wird autonom in den globalen Dependency-Injection-Containern registriert, wodurch Konfigurationsdrift und NullReference-Ausnahmen zur Laufzeit vollständig eliminiert werden.

### Step 4: 4. Sofortige Deployment-Bereitschaft

Innerhalb von 0,8 Sekunden wird die CLI beendet. Der gesamte End-to-End Bounded Context ist vollständig, kompiliert und aktiv gesichert. Ihre Ingenieure können sofort mit dem Schreiben reiner Geschäftslogik beginnen.

<!-- Continuous Deterministic Delivery (CDD) -->
```bash
$ pnpm run cli module new EnterpriseBilling

[SYS] Booting Deterministic Scaffolding Engine...
[SYS] Compiling 111 Handlebars Execution Matrices (@scripe/codegen)...

✓ Created Domain Layer [EnterpriseBilling.Domain]
  → Aggregates/BillingAccount.cs
  → ValueObjects/Currency.cs
  → Events/InvoiceGeneratedDomainEvent.cs
  
✓ Created Application Layer [EnterpriseBilling.Application]
  → Commands/GenerateInvoice/GenerateInvoiceCommand.cs
  → Commands/GenerateInvoice/GenerateInvoiceValidator.cs (FluentValidation)
  → Queries/GetAccountLedger/GetAccountLedgerQuery.cs
  
✓ Created Infrastructure Layer [EnterpriseBilling.Infrastructure]
  → Persistence/BillingAccountConfiguration.cs (EF Core)
  → Persistence/BillingAccountRepository.cs
  → Security/BillingPermissionSeeder.cs (RBAC Injection)

✓ Created Presentation Layer [EnterpriseBilling.Presentation]
  → Controllers/BillingController.cs (JWT Secured)
  
✓ Created Vite + TanStack Router Frontend [EnterpriseBilling.UI]
  → domain/entities/BillingAccount.ts (Zod Schema)
  → presentation/viewmodels/useBillingViewModel.ts (TanStack Query)
  → presentation/views/BillingDashboardView.tsx (Tailwind UI)
  
[VERIFY] Mathematical Clean Architecture Conformance: PASSED
[READY] Successfully generated 18 immutable artifacts in 0.8s.
```

## Nachweisbare architektonische Perfektion

| Architektonische Grenze | Generierte Topographie | Enthaltene funktionale Artefakte |
| --- | --- | --- |
| Domain-Engine | 2 Kern-Dateien | Klasse für reiche Entitäten, agnostische Repository-Spezifikationsschnittstelle. |
| Anwendungs-Pipeline (Application) | 4 Pipeline-Dateien | Create-Befehl + Handler, Listen-Abfrage + Handler, strenge Fluent Validation. |
| Infrastrukturschicht (Infrastructure) | 4 konkrete Dateien | Repository-Implementierung, EF Core-Mapping, DI-Auflösung, Berechtigungs-Seeding. |
| Präsentationsschicht (Presentation) | 5 modulare Dateien | Zod-Schema, TanStack Query-Integration, View, ViewModel-Orchestrator, DI-Registry. |
| Verbindendes Routing | 1 Einstiegspunkt | TanStack Router-Layout und dynamischer Datenkonnektor. |

## Uneingeschränkte Vorlagenerweiterbarkeit

SCRIPE lehnt starre Generierungsbeschränkungen kategorisch ab. Das gesamte interne Schema wird durch 66 tiefgreifend konfigurierbare Handlebars-Vorlagen angetrieben, sodass Ihre Chefarchitekten das Rendering-Verhalten auf granularer Ebene überschreiben können. Jedes generierte Byte steht vollständig unter Ihrer Kontrolle.

- 66 unabhängige Handlebars-Dateien diktieren exakte syntaktische Layouts.
- Erzwingt mathematisch Clean Architecture und eliminiert physisch architektonischen Drift.
- Beseitigt die kognitive Belastung durch das Schreiben von Boilerplate-Code vollständig.
- REST-Endpunkte werden sofort mit strikter, auf den Mandanten beschränkter Kryptographie injiziert.
- Granulare Kontrolle über strenge scripe.config.json-Schemata.

---

## See Also

- [Clean Architecture](../../commercial-docs/25-developer)
- [API-Design & Architektur](../../commercial-docs/25-developer)

