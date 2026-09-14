# Arquitectura Limpia

Una exploración profunda sobre las dependencias aisladas matemáticamente, las primitivas DDD y los patrones SOLID que impulsan el motor central de SCRIPE.

Transforme el caos de dependencias en una profunda claridad organizativa. La implementación de la Arquitectura Limpia de SCRIPE previene físicamente la degradación estructural, garantizando que su base de código se mantenga impecable, legible e infinitamente escalable a lo largo de décadas de iteración continua.

## Estratificación Arquitectónica Estricta

| Capa | Responsabilidad | Dependencias |
| --- | --- | --- |
| Dominio (Domain) | Entidades, objetos de valor, eventos de dominio, especificaciones | Ninguna (C# puro) |
| Aplicación (Application) | Comandos, consultas, validadores, comportamientos | Solo Dominio |
| Infraestructura (Infrastructure) | Repositorios, EF Core, servicios externos | Dominio + Aplicación |
| Presentación (Presentation) | Controladores, middleware, endpoints de API | Aplicación |

## Operaciones CQRS de Alto Rendimiento

Demuela los cuellos de botella transaccionales. Al segregar las responsabilidades de Comando (Escritura) y Consulta (Lectura) a través de la canalización de SCRIPE mediator, SCRIPE le permite escalar, almacenar en caché y optimizar de forma independiente los flujos agresivos de ingestión de datos sin afectar la latencia de lectura por debajo de un segundo.

| Componente | Propósito | Ejemplo |
| --- | --- | --- |
| Comando (Command) | Operación de escritura (crear, actualizar, eliminar) | CreateUserCommand |
| Consulta (Query) | Operación de lectura (listar, detalle, buscar) | GetUsersQuery |
| Manejador (Handler) | Ejecución de la lógica de negocio | CreateUserCommandHandler |
| Validador (Validator) | Validación de entrada (FluentValidation) | CreateUserValidator |
| Comportamiento (Behavior) | Transversal (registro, validación, almacenamiento en caché) | ValidationBehavior<T> |

## Diseño SOLID Matemáticamente Demostrable

### layers Responsabilidad Única (Single Responsibility)

Cada clase orquesta exactamente una operación, eliminando permanentemente las 'clases Dios' y los conflictos de fusión de código (merge conflicts).

### zap Principio Abierto/Cerrado (Open/Closed)

Inyecte nuevas características empresariales de forma continua a través de interfaces sin mutar nunca el motor central que ya está probado en batalla.

### shield Inversión de Dependencias (Dependency Inversion)

La política de alto nivel dicta los detalles de bajo nivel. La infraestructura sirve al dominio, nunca a la inversa.

### building Segregación de Interfaces (Interface Segregation)

Los contratos hiperenfocados garantizan que los componentes solo dependan de los métodos precisos que absolutamente requieren para funcionar.

## Paridad en el Diseño Guiado por el Dominio (DDD)

Cierre el abismo entre la implementación técnica y la estrategia de negocio. Nuestras robustas primitivas DDD —Entidades Enriquecidas, Objetos de Valor (Value Objects) y Eventos de Dominio— garantizan que su código base refleje físicamente la compleja realidad operativa de su empresa, haciendo que el sistema sea comprensible al instante tanto para expertos del dominio como para ingenieros.

## Determinismo en el Frontend mediante SOLID

SCRIPE extiende la disciplina del backend directamente hacia el ecosistema React. Al separar estrictamente las Vistas (Views) sin estado y de iteración rápida, de los ViewModels cargados de lógica, garantizamos una predictibilidad absoluta de la interfaz de usuario y eliminamos permanentemente los comportamientos de renderizado erráticos.

<!-- SOLID View/ViewModel Pattern -->
```typescript
// View — Pure UI (~60 lines, zero logic)
/**
 * Presentation UI component rendering the employee list view.
 * Arranges layout boundaries and accessibility targets (WCAG, tab index) using the core design library (@core/ui/*).
 */
export function EmployeeListView() {
  const vm = useEmployeeListViewModel();
  return (
    <div>
      <FilterSection {...vm.filters} />
      <StatisticsSection {...vm.statistics} />
      <GenericCrudView crud={vm.table} columns={vm.columns} />
    </div>
  );
}

// ViewModel — All Logic (composing section ViewModels)
/**
 * React hook/ViewModel orchestrating state and data flows for employee list view model.
 * Handles active states updates, form fields validations, and browser navigation controllers.
 */
export function useEmployeeListViewModel() {
  const filters = useFilterViewModel();
  const statistics = useStatisticsViewModel();
  const table = useCrudViewModel(config);
  const columns = [...]; // Defined here, not in View
  return { filters, statistics, table, columns };
}
```

## El ROI Exponencial del Diseño Limpio

| Beneficio | Impacto |
| --- | --- |
| Capacidad de prueba (Testability) | Cada capa es testeable de forma aislada, es factible una cobertura de más del 80% |
| Mantenibilidad | Los cambios en una capa no se propagan a las demás |
| Escalabilidad | Extraiga fácilmente módulos hacia microservicios |
| Inducción (Onboarding) | Los nuevos desarrolladores entienden la estructura inmediatamente |
| Flexibilidad | Cambie la base de datos, el framework o la UI de forma independiente |

---

## See Also

- [Herramientas Deterministas Supercargadas](../../commercial-docs/15-developer)
- [Diseño y Arquitectura de la API](../../commercial-docs/15-developer)

