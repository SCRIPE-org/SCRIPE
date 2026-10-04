# 数据主体权利 (DSR)

描述

数据主体请求 (DSR) 是个人根据数据保护法行使其权利的正式请求。合规模块提供了一个完整且结构化的 DSR 工作流程：提交、分配、审核、处理和关闭 — 具有完整的只增审计跟踪和 SLA 跟踪。

> [!NOTE]
> **DSR 数据主体权利请求强制执行机制**
> 
> 每一宗个人数据合规请求均进行不可篡改的加密存证，设定自动化 SLA 闭环时限，并在执行永久删除前经过多级审批鉴权。

## 请求类型

系统支持 GDPR 和 CCPA 法规定义的五种 DSR 类型：

| 请求类型 | 描述 | GDPR 条款引用 |
| --- | --- | --- |
| Access | 访问权（第 15 条）。数据主体请求处理目的、个人数据类别和接收方列表。 | Article 15 |
| Export | 数据可携权（第 20 条）。数据主体请求其个人数据的机器可读副本。 | Article 20 |
| Erasure | 删除权 / 被遗忘权（第 17 条）。数据主体请求永久删除或匿名化其 PII。 | Article 17 |
| Rectification | 纠正权（第 16 条）。数据主体请求纠正不准确或不完整的个人数据。 | Article 16 |
| Restriction | 限制处理权（第 18 条）。数据主体请求在保留数据存储的同时暂停数据处理。 | Article 18 |

## 请求生命周期

DSR 工单被建模为具有审核周期和安全确认状态的过渡，以防止意外和不可逆的删除：

```mermaid
graph TD
    submit(["1. 提交请求"])
    %% submit: 数据主体通过 SubmitDsrCommand 提交 DSR 请求。状态设为等待中并计算 SLA 截止日期。
    review(["2. 管理员审核"])
    %% review: 管理员通过 ReviewDsrCommand 审核请求，将状态过渡为已批准或已拒绝。
    confirm{{"3. 确认删除"}}
    %% confirm: 删除请求需要通过 ConfirmErasureCommand 进行手动确认，从而将 ErasureConfirmed 设为 true。
    executing{{"4. DSR 执行任务"}}
    %% executing: 每 5 分钟运行一次的 DsrExecutionJob 会按多达 50 个元素的批次处理已确认/批准的请求。
    completed(["5. 状态: 已完成"])
    %% completed: 在所有模块中成功执行，并存储完成时间戳。
    rejected["状态: 已拒绝"]
    %% rejected: 管理员在审核期间拒绝请求。保存解决备注。
    cancelled["状态: 已取消"]
    %% cancelled: 等待中、审核中或已批准的请求可以随时手动取消。
    partial["6. 部分完成"]
    %% partial: 如果任何模块提供程序失败，DSR 将过渡为部分完成，并递增 RetryCount（最多 3 次）。
    submit -->|"分配并移至审核中"| review
    review -->|"删除请求所需"| confirm
    review -->|"拒绝请求"| rejected
    confirm -->|"获取并开始处理"| executing
    executing -->|"所有模块均成功"| completed
    executing -->|"任何模块失败"| partial
    partial -->|"重试失败的模块"| executing
    submit -->|"取消请求"| cancelled
    review -->|"取消请求"| cancelled
```

## DSR 匿名化执行流程

删除请求的执行通过分发的提供程序实现跨模块异步匿名化个人数据：

```mermaid
graph TD
    job(["DsrExecutionJob 触发"])
    %% job: 每 5 分钟运行一次，检索已批准且准备执行的删除请求。
    check{{"安全检查门禁"}}
    %% check: 验证 ErasureConfirmed = true 且 ErasureExecuteAfter 宽限期已过。
    token(["生成匿名化令牌"])
    %% token: 根据数据主体 ID 生成安全的 SHA-256 匿名化令牌。
    fanout(["模块分发"])
    %% fanout: 循环遍历所有实现了 IUserDataAnonymizer 的已注册合规提供程序。
    exec{{"零分配内存执行"}}
    %% exec: 通过 EF Core 的 ExecuteUpdateAsync 执行数据库更新以擦除 PII 字段。
    eval["评估结果"]
    %% eval: 检查模块执行报告以确认成功完成。
    comp(["设置状态: 已完成"])
    %% comp: DSR 工单被标记为已完成，并保存 CompletedAt 时间戳。
    part["设置状态: 部分完成"]
    %% part: 记录错误，递增 RetryCount，并将失败的模块放入重试队列（最多 3 次）。
    job -->|"检索批次"| check
    check -->|"如果安全门禁已通过"| token
    token -->|"构建令牌"| fanout
    fanout -->|"调用匿名化程序"| exec
    exec -->|"收集状态"| eval
    eval -->|"如果全部成功"| comp
    eval -->|"如果任何失败"| part
```

## SLA 跟踪与截止日期计算

合规法规规定了严格的响应时间。SCRIPE 会在管理员控制面板上自动计算并跟踪 SLA 指标：

> [!WARNING]
> **SLA 截止日期逻辑**
> 
> 截止日期在提交时通过读取活动的 RegulationProfile（GDPR：30 天，CCPA：45 天）来计算。SLA 进度按百分比动态计算：(当前时间 - CreatedAt) / (截止日期 - CreatedAt) * 100。

### 升级引擎与警报

DsrEscalationJob 每天 08:00 UTC 运行，以评估 SLA 消耗情况并升级逾期工单：

## 可扩展提供程序架构

为了保持松耦合，合规模块使用 IUserDataProvider 和 IUserDataAnonymizer 抽象与其他模块通信：

> [!NOTE]
> **身份模块集成**
> 
> IdentityUserDataProvider 导出个人资料元数据、活动登录会话以及绑定的外部登录。IdentityUserDataAnonymizer 使用高性能、零分配的数据库更新，将名称替换为匿名化令牌，将电子邮件格式化为 {token}@anonymized.invalid，将电话号码设为 null，并将活动会话 IP 标记为 'ANONYMIZED'。

> [!NOTE]
> **合规模块集成**
> 
> ComplianceUserDataProvider 导出请求日志和同意登记项。ComplianceUserDataAnonymizer 擦除历史 DSR（SubjectEmail 和 RequesterNotes）以及同意日志（IpAddress 和 UserAgent）中的个人信息。

## 实体参考

DSR 核心领域聚合根详尽记录申请元数据、流转状态、经权威验证的主体识别凭证及底层执行时间戳。

| 字段 | 类型 | 描述 |
| --- | --- | --- |
| Id | Guid | DSR 请求的唯一标识符。 |
| TenantId | Guid | 引用租户上下文的外键。 |
| SubjectEmail | String | 数据主体电子邮件地址（擦除时匿名化）。 |
| RequestType | Enum | DSR 类型（访问、导出、删除、纠正、限制）。 |
| Status | Enum | 请求的当前生命周期状态。 |
| Deadline | DateTime | 计算得出的 SLA 响应截止日期。 |
| ErasureConfirmed | Boolean | 布尔标志，为后台任务解锁删除请求。 |
| ErasureExecuteAfter | DateTime? | 执行阈值，强制执行自适应宽限期。 |
| ExportFileUrl | String | 用于下载分发的导出数据压缩包的 URL。 |
| AssignedTo | Guid? | 引用被分配管理员的外键。 |
| RetryCount | Integer | 失败模块执行的当前重试尝试计数。 |
| CompletedAt | DateTime? | 指示 DSR 何时完成的时间戳。 |

## CQRS 命令处理器与跨模块领域事件

DSR 处理深度依托 CQRS 读写分离管线，跨模块边界广播领域事件，驱动各微服务注册的数据脱敏与清理插件。

<!-- SubmitDsrCommandHandler.cs -->
```csharp
public class SubmitDsrCommandHandler : ICommandHandler<SubmitDsrCommand, Guid>
{
    public async Task<Result<Guid>> Handle(SubmitDsrCommand request, CancellationToken ct)
    {
        // 1. Calculate SLA deadline based on regulation profile
        var regulation = await _regulationRepo.GetByCodeAsync(request.RegulationCode, ct);
        var deadline = DateTime.UtcNow.AddDays(regulation.ResponseSlaDays);
        
        // 2. Create the entity
        var dsr = new DataSubjectRequest
        {
            TenantId = _tenantContext.TenantId,
            SubjectEmail = request.SubjectEmail,
            RequestType = request.RequestType,
            RegulationCode = request.RegulationCode,
            Status = DsrStatus.Pending,
            Deadline = deadline
        };
        
        await _repository.AddAsync(dsr, ct);
        await _unitOfWork.SaveChangesAsync(ct);
        
        // 3. Domain event triggers webhook
        dsr.AddDomainEvent(new DsrSubmittedEvent(dsr.Id));
        
        return Result<Guid>.Success(dsr.Id);
    }
}
```

## API 端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/compliance/dsr` | 受理并登记新的数据主体权利行使工单（查阅访问、信息更正或注销擦除）。 | AdminOnly | `compliance_dsr.create` |
| `GET` | `/api/v1/compliance/dsr` | 分页检索已受理的数据主体权利工单列表，支持法定时限 SLA 状态监控。 | AdminOnly | `compliance_dsr.view` |
| `GET` | `/api/v1/compliance/dsr/{id}` | 获取指定权利工单的全生命周期轨迹、自动化资产检索日志与归档产物。 | AdminOnly | `compliance_dsr.view` |
| `POST` | `/api/v1/compliance/dsr/{id}/review` | 将数据主体工单流转至人工复核阶段并登记合规主管的专业审查备忘。 | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/confirm` | 系统自动化执行相应处置动作并签署确认数据权利工单的最终归档完结。 | AdminOnly | `compliance_dsr.review` |
| `POST` | `/api/v1/compliance/dsr/{id}/assign` | 将待办数据主体权利工单指派给指定的合规经办专员或数据保护官。 | AdminOnly | `compliance_dsr.manage` |

## 快速入门指南

### Step 1: 播种合规配置文件

运行开发播种程序以使用 SLA 天数填充 GDPR 和 CCPA 法规配置文件。

### Step 2: 提交数据主体请求

使用 POST 端点记录新请求。系统验证输入约束并计算截止日期。

```json
POST /api/v1/compliance/dsr
{
  "requestType": "Export",
  "regulationCode": "GDPR",
  "subjectEmail": "user@example.com"
}
```

### Step 3: 审核并批准

指定的合规官审核工单。批准删除 DSR 会设置宽限期并等待最终确认。

---

## See Also

- [合规模块](../../technical-docs/18-module-compliance)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)

