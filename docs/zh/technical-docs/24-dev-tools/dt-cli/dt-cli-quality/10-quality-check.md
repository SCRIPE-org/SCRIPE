# Quality Check 架构指南

SCRIPE 平台生态中关于 qualityCheck 的完整架构规格、参数参考与运维实战指南。

深入解析 qualityCheck 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
SCRIPE 引擎：[Check] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Linting (oxlint)

```bash
$ scripe lint --fix
SCRIPE 引擎：[Lint] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Formatting (CSharpier)

```bash
$ scripe format --check
SCRIPE 引擎：[Format] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Bundle Analyzer

```bash
$ scripe analyze frontend --size
SCRIPE 引擎：[Analyze] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Quality Check 架构指南

### Check 指令

全能质量铁门：一次性执行代码检查、格式化、后端编译、前端构建、完整测试套件及 7 国语言审计。

<!-- Syntax & Example -->
```bash
$ scripe check [--quick] [--fix] [--json]

# Real-world usage:
$ scripe check --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting + compilation only, skipping test execution |
| --fix | boolean | false | Automatically auto-fix lint and code formatting violations before verifying |
| --json | boolean | false | Structured JSON audit output for pull request gatekeepers |

### Lint 指令

在前端 TypeScript 代码上运行 Oxlint 与 ESLint，强制执行无障碍规范及现代 React 最佳实践。

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target codebase subsystem |
| --fix | boolean | false | Auto-fix detected stylistic issues in place |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### Format 指令

根据仓库代码风格规范统一格式化所有源代码文件（.cs、.ts、.tsx、.json、.md）。

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--dry-run]

# Real-world usage:
$ scripe format --check
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | all | Target subsystem |
| --check | boolean | false | Verify-only mode (fails with non-zero exit code if unformatted) |
| --dry-run | boolean | false | Show unified diff of unformatted files |

### Analyze 指令

运行 Webpack 及 Turbopack 打包分析器，直观展示前端 JavaScript 代码块体积与代码拆分点。

<!-- Syntax & Example -->
```bash
$ scripe analyze [target] [--size] [--deps]

# Real-world usage:
$ scripe analyze frontend --size
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | frontend | Target subsystem |
| --size | boolean | true | Show bundle size table and Next.js route chunks |
| --deps | boolean | false | Show dependency count breakdown per module |

> [!NOTE]
> **Quality Check 架构指南**
> 
> SCRIPE 平台生态中关于 qualityCheck 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

