# Quality Tests 架构指南

SCRIPE 平台生态中关于 qualityTests 的完整架构规格、参数参考与运维实战指南。

深入解析 qualityTests 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Run All Tests

```bash
$ scripe test --coverage
SCRIPE 引擎：[TestAll] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### xUnit + Moq Backend

```bash
$ scripe test backend --verbose
SCRIPE 引擎：[TestBe] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Playwright UI Mode

```bash
$ scripe e2e --ui
SCRIPE 引擎：[E2e] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Storybook Catalog

```bash
$ scripe storybook --build
SCRIPE 引擎：[Sb] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Quality Tests 架构指南

### Test 指令

执行企业级指令 Test，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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

### E2e 指令

执行企业级指令 E2e，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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

### Storybook 指令

执行企业级指令 Storybook，提供类型安全参数校验、安全防护门禁及预运行（dry-run）模式支持。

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
> **Quality Tests 架构指南**
> 
> SCRIPE 平台生态中关于 qualityTests 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

