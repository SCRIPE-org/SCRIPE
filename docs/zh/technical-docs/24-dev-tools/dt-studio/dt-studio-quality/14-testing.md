# Testing 架构指南

SCRIPE 平台生态中关于 testing 的完整架构规格、参数参考与运维实战指南。

深入解析 testing 的系统架构、底层契约设计、核心参数矩阵与自动化质量门禁。

**交互式命令行与终端模拟器**

#### Primary Daemon Execution

```bash
$ scripe studio --port 4200 --engine-port 4201
SCRIPE 引擎：[Run] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

#### Reconciliation & AST Verification

```bash
$ scripe studio status --json
SCRIPE 引擎：[E2e] 执行成功。生成的文件与架构契约已通过校验，0 警告。
```

```mermaid
graph TD
    node1(["Runner 节点"])
    node2(["Vitest 节点"])
    node3{{"Playwright 节点"}}
    node4(["Coverage 节点"])
    node1 -->|"Unit 流转"| node2
    node2 -->|"E2e 流转"| node3
    node3 -->|"Report 流转"| node4
```

## Testing 架构指南

| Interface Control | Trigger / Hotkey | Default State | Operational Behavior & Effect |
| --- | --- | --- | --- |
| Test Suite Tabs | Click Suite Tab | All Tests (14) | Filters test runner by Unit Tests, Integration Tests, Vitest, or Playwright E2E |
| Run All Tests CTA | Click Button / Hotkey | Armed | Executes entire monorepo test suite with live terminal progress stream |
| Watch Mode Toggle | Click Switch | Disabled | Re-runs relevant test files automatically when saving code changes |
| Coverage Percentage Bars | Inspect Bar | 88.4% Line | Displays Line, Branch, and Method code coverage metrics per module |
| Failed Test Diagnostics Drawer | Click Error | Stack Trace | Opens detailed failure assertion with clickable file links directly to source |

### Testing 架构指南

### Step 1: Testing 架构指南

SCRIPE 平台生态中关于 testing 的完整架构规格、参数参考与运维实战指南。

<!-- Step 1: Run xUnit Backend Tests -->
```bash
scripe test backend
```

### Step 2: Testing 架构指南

SCRIPE 平台生态中关于 testing 的完整架构规格、参数参考与运维实战指南。

<!-- Step 2: Run Vitest Frontend Tests -->
```bash
scripe test frontend
```

### Step 3: Testing 架构指南

SCRIPE 平台生态中关于 testing 的完整架构规格、参数参考与运维实战指南。

<!-- Step 3: Run Playwright Browser E2E -->
```bash
scripe e2e --headed
```

<!-- Domain/Entities/TESTINGSample.cs -->
```csharp
// Clean Architecture Virtual AST Output
namespace SCRIPE.TESTING.Domain.Entities;

public class SampleTestingEntity : AuditableEntity
{
    public string Name { get; set; } = string.Empty;
    public decimal Amount { get; set; }
    public EntityStatus Status { get; set; } = EntityStatus.Active;
    
    // Logical cross-module reference (Never direct physical foreign key)
    public Guid LogicalTenantId { get; set; }
}
```

> [!TIP]
> **Testing 架构指南**
> 
> SCRIPE 平台生态中关于 testing 的完整架构规格、参数参考与运维实战指南。

---

## See Also

- [Overview 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Dashboard 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-core)
- [Schema Designer 架构指南](../../technical-docs/24-dev-tools/dt-studio/dt-studio-design)

