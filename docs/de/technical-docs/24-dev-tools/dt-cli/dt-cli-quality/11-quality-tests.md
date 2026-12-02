# Quality Tests Dokumentation

Umfassende Architekturreferenz und Betriebsanleitung für qualityTests im SCRIPE-Ökosystem.

Tiefe Architektureinblicke und Entwicklerhandbuch für qualityTests mit detaillierten Arbeitsabläufen, Parametern und Prüf-Gates.

**Interaktive CLI- & Terminal-Simulation**

#### Run All Tests

```bash
$ scripe test --coverage
SCRIPE Engine: Erfolgreich ausgeführt für [TestAll]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### xUnit + Moq Backend

```bash
$ scripe test backend --verbose
SCRIPE Engine: Erfolgreich ausgeführt für [TestBe]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Playwright UI Mode

```bash
$ scripe e2e --ui
SCRIPE Engine: Erfolgreich ausgeführt für [E2e]. Generierte Artefakte ohne Warnungen verifiziert.
```

#### Storybook Catalog

```bash
$ scripe storybook --build
SCRIPE Engine: Erfolgreich ausgeführt für [Sb]. Generierte Artefakte ohne Warnungen verifiziert.
```

## Quality Tests Dokumentation

### Test-Befehl

Führt den Enterprise-Befehl Test mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### E2e-Befehl

Führt den Enterprise-Befehl E2e mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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

### Storybook-Befehl

Führt den Enterprise-Befehl Storybook mit typsicheren Parametern, Sicherheits-Gates und Dry-Run-Vorschau aus.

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
> **Quality Tests Dokumentation**
> 
> Umfassende Architekturreferenz und Betriebsanleitung für qualityTests im SCRIPE-Ökosystem.

---

## See Also

- [Scaff Module Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain Dokumentation](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

