# Quality Tests

Run .NET backend tests, Vitest suites, Playwright E2E browsers, Storybook builds, and Cobertura/LCOV coverage merges.

Deep architectural dive and developer guide for qualityTests, detailing operational workflows, parameters, and verification gates.

**Interactive CLI & Terminal Simulation**

#### Run All Tests

```bash
$ scripe test --coverage
SCRIPE Engine: Executed successfully for [TestAll]. Generated artifacts verified with 0 warnings.
```

#### xUnit + Moq Backend

```bash
$ scripe test backend --verbose
SCRIPE Engine: Executed successfully for [TestBe]. Generated artifacts verified with 0 warnings.
```

#### Playwright UI Mode

```bash
$ scripe e2e --ui
SCRIPE Engine: Executed successfully for [E2e]. Generated artifacts verified with 0 warnings.
```

#### Storybook Catalog

```bash
$ scripe storybook --build
SCRIPE Engine: Executed successfully for [Sb]. Generated artifacts verified with 0 warnings.
```

## Quality Tests

### Test Command

Executes platform operational workflow for Test with type-safe parameters, verification gates, and dry-run preview support.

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

### E2e Command

Executes platform operational workflow for E2e with type-safe parameters, verification gates, and dry-run preview support.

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

### Storybook Command

Executes platform operational workflow for Storybook with type-safe parameters, verification gates, and dry-run preview support.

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
> **Quality Tests**
> 
> Run .NET backend tests, Vitest suites, Playwright E2E browsers, Storybook builds, and Cobertura/LCOV coverage merges.

---

## See Also

- [Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

