# Documentation Quality Tests

Référence architecturale et manuel opérationnel complet pour qualityTests au sein de l'écosystème SCRIPE.

Plongée architecturale et guide développeur pour qualityTests, détaillant les flux de travail, les paramètres et les portes de vérification.

**Simulation Interactive de CLI & Terminal**

#### Run All Tests

```bash
$ scripe test --coverage
Moteur SCRIPE : Exécution réussie pour [TestAll]. Artefacts générés vérifiés avec 0 avertissement.
```

#### xUnit + Moq Backend

```bash
$ scripe test backend --verbose
Moteur SCRIPE : Exécution réussie pour [TestBe]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Playwright UI Mode

```bash
$ scripe e2e --ui
Moteur SCRIPE : Exécution réussie pour [E2e]. Artefacts générés vérifiés avec 0 avertissement.
```

#### Storybook Catalog

```bash
$ scripe storybook --build
Moteur SCRIPE : Exécution réussie pour [Sb]. Artefacts générés vérifiés avec 0 avertissement.
```

## Documentation Quality Tests

### Commande Test

Exécute la commande d'entreprise Test avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande E2e

Exécute la commande d'entreprise E2e avec des paramètres typés, des contrôles de sécurité et un aperçu.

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

### Commande Storybook

Exécute la commande d'entreprise Storybook avec des paramètres typés, des contrôles de sécurité et un aperçu.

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
> **Documentation Quality Tests**
> 
> Référence architecturale et manuel opérationnel complet pour qualityTests au sein de l'écosystème SCRIPE.

---

## See Also

- [Documentation Scaff Module](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Scaff Blueprint](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Documentation Code Domain](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

