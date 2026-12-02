# Documentación de Quality Tests

Referencia arquitectónica y manual operativo completo para qualityTests dentro del ecosistema SCRIPE.

Inmersión arquitectónica profunda y guía de desarrollo para qualityTests, detallando flujos de trabajo, parámetros y puertas de verificación.

**Simulación Interactiva de CLI y Terminal**

#### Run All Tests

```bash
$ scripe test --coverage
Motor SCRIPE: Ejecutado exitosamente para [TestAll]. Artefactos generados verificados sin advertencias.
```

#### xUnit + Moq Backend

```bash
$ scripe test backend --verbose
Motor SCRIPE: Ejecutado exitosamente para [TestBe]. Artefactos generados verificados sin advertencias.
```

#### Playwright UI Mode

```bash
$ scripe e2e --ui
Motor SCRIPE: Ejecutado exitosamente para [E2e]. Artefactos generados verificados sin advertencias.
```

#### Storybook Catalog

```bash
$ scripe storybook --build
Motor SCRIPE: Ejecutado exitosamente para [Sb]. Artefactos generados verificados sin advertencias.
```

## Documentación de Quality Tests

### Comando Test

Ejecuta el comando empresarial Test con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe test [target] [options]

# Real-world usage:
$ scripe test backend --coverage
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | e2e | all | Test runner target |
| --coverage | boolean | false | Generate code coverage report with threshold enforcement |
| --watch | boolean | false | Watch mode: re-execute affected test files on code change |
| --verbose | boolean | false | Display full test case names and duration breakdown |

### Comando E2e

Ejecuta el comando empresarial E2e con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe e2e [suite] [options]

# Real-world usage:
$ scripe e2e --headed --debug
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [suite] | string (filepath) | - | Specific Playwright test spec to execute |
| --headed | boolean | false | Launch visible Chromium/WebKit/Firefox browser instances |
| --ui | boolean | false | Open interactive Playwright UI trace inspector |
| --debug | boolean | false | Pause at every step for manual debugging |
| --update-snapshots | boolean | false | Update visual regression baseline PNGs |

### Comando Storybook

Ejecuta el comando empresarial Storybook con parámetros de tipos seguros, puertas de seguridad y vista previa.

<!-- Syntax & Example -->
```bash
$ scripe storybook [--build] [--port <port>]

# Real-world usage:
$ scripe storybook --port 6006
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --build | boolean | false | Compile static Storybook HTML catalog into dist/storybook |
| --port <port> | integer | 6006 | Custom HTTP listening port for Storybook dev server |

> [!NOTE]
> **Documentación de Quality Tests**
> 
> Referencia arquitectónica y manual operativo completo para qualityTests dentro del ecosistema SCRIPE.

---

## See Also

- [Documentación de Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentación de Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

