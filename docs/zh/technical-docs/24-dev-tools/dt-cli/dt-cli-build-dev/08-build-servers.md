# Build Servers 架构指南

SCRIPE 平台生态中关于 buildServers 的完整架构规格、参数参考与运维实战指南。

深入解析 buildServers 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**Build Servers 架构指南**

**交互式命令行与终端模拟器**

#### Dev All Concurrent

```bash
$ scripe dev all
SCRIPE 引擎：[DevAll] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Backend Roslyn Build

```bash
$ scripe build backend --release
SCRIPE 引擎：[BuildBe] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Frontend Turbopack

```bash
$ scripe build frontend
SCRIPE 引擎：[BuildFe] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Production Boot

```bash
$ scripe start all --published
SCRIPE 引擎：[Start] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

## Build Servers 架构指南

### Build 指令

以开启 TreatWarningsAsErrors 严格模式编译代码库目标（后端 .NET 10、前端 Next.js 16 或文档门户）。

<!-- Syntax & Example -->
```bash
$ scripe build <backend | frontend | docs | all | cli> [options]

# Real-world usage:
$ scripe build all --release
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | cli | - | Monorepo subsystem to compile |
| --release | boolean | false | Compile backend in Release configuration with optimizations |
| --no-restore | boolean | false | Skip implicit NuGet restoration during build |

### Dev 指令

启动具备热重载的并发开发服务器（API 后端 dotnet watch 位于 :5001，Next.js Turbopack 位于 :3000，文档位于 :3002）。

<!-- Syntax & Example -->
```bash
$ scripe dev <backend | frontend | docs | all> [options]

# Real-world usage:
$ scripe dev all --no-browser
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | backend | frontend | docs | all | - | Development server target |
| --no-browser | boolean | false | Prevent automatic browser launch on startup |
| -e, --env <env> | string | development | Target environment variables configuration |

### Start 指令

在独立的容器优化模式下启动后端服务与前端应用程序的发布生产构建。

<!-- Syntax & Example -->
```bash
$ scripe start <frontend | backend | docs | all> [options]

# Real-world usage:
$ scripe start all --published
```

| Parameter / Flag | Type | Default | Description |
| --- | --- | --- | --- |
| <target> | frontend | backend | docs | all | - | Production runtime target |
| --published | boolean | false | Start backend directly from pre-compiled published DLLs |
| -p, --port <port> | integer | 3000 | Custom HTTP listening port for frontend |
| -e, --env <env> | string | production | Production environment profile |

> [!NOTE]
> **Build Servers 架构指南**
> 
> SCRIPE 平台生态中关于 buildServers 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Scaff Module 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Scaff Blueprint 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-scaffolding)
- [Code Domain 架构指南](../../technical-docs/24-dev-tools/dt-cli/dt-cli-codegen)

