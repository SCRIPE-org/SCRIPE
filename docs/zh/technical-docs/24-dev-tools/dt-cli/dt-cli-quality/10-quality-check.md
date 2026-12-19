# Quality Check 架构指南

SCRIPE 平台生态中关于 qualityCheck 的完整架构规格、参数参考与运维实战指南。

深入解析 qualityCheck 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### 5-Stage Pre-Push Gate

```bash
$ scripe check
SCRIPE 引擎：[Check] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Linting (oxlint + Roslynator)

```bash
$ scripe lint --fix
SCRIPE 引擎：[Lint] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Formatting (CSharpier + oxfmt)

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
$ scripe check [--quick] [--fix] [--changed] [--base <ref>] [--verify-seed] [--skip-db-diff] [--json]

# Real-world usage:
$ scripe check --quick --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| --quick | boolean | false | Fast mode: run linting, formatting, compilation, locales, and EF diff without full test suites |
| --fix | boolean | false | Auto-fix lint and formatting violations before verifying |
| --changed | boolean | false | Scope lint, format, and arch-check checks to files changed in git |
| --base <ref> | string | auto | Git base ref for --changed PR scoping (e.g. origin/development) |
| --verify-seed / --skip-db-diff | boolean | false | Run 2x idempotent seeding check or skip EF pending-model check |
| --json | boolean | false | Structured JSON audit output for CI pipelines |

### Lint 指令

在前端 TypeScript 代码上运行 Oxlint (TypeScript) 与 Roslynator (C#)，强制执行无障碍规范及现代 React 最佳实践。

<!-- Syntax & Example -->
```bash
$ scripe lint [target] [--fix] [--changed] [--base <ref>] [--oxc] [--roslynator] [--dry-run]

# Real-world usage:
$ scripe lint frontend --fix
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (oxlint for TS, Roslynator for C#, dart analyze for mobile) |
| --fix | boolean | false | Auto-fix detected issues in place |
| --changed / --base <ref> | boolean / string | false | Scope lint to branch-changed files only |
| --oxc / --roslynator | boolean | false | Explicitly invoke oxlint or Roslynator pass |
| --dry-run | boolean | false | Preview what --fix would change without modifying files |

### Format 指令

根据仓库代码风格规范统一格式化所有源代码文件（.cs、.ts、.tsx、.json、.md）。

<!-- Syntax & Example -->
```bash
$ scripe format [target] [--check] [--changed] [--base <ref>] [--csharpier] [--dry-run]

# Real-world usage:
$ scripe format --check --changed --base origin/development
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | docs | mobile | all | Target subsystem (CSharpier for C#, oxfmt+oxlint for TS, dart format for mobile) |
| --check | boolean | false | Verify-only mode (exits non-zero if unformatted) |
| --changed / --base <ref> | boolean / string | false | Format or verify only files modified against the git base ref |
| --csharpier / --dry-run | boolean | false | Target CSharpier directly or preview changes without writing |

### Analyze 指令

运行 Webpack 及 Vite 打包分析器，直观展示前端 JavaScript 代码块体积与代码拆分点。

<!-- Syntax & Example -->
```bash
$ scripe analyze [target] [--size] [--deps]

# Real-world usage:
$ scripe analyze frontend --size
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| [target] | frontend | backend | frontend | Target subsystem |
| --size | boolean | true | Show bundle size table and Vite + TanStack Router route chunks |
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

