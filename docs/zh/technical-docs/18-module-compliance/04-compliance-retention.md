# 数据保留政策

定义数据保留期和自动过期操作（删除或匿名化），以遵守GDPR第5(1)(e)条。

数据保留政策定义必须将特定类别的数据保留多长时间，以及保留期满后会发生什么。SCRIPE通过后台作业自动执行这些政策，消除了管理数据生命周期的手动开销。

> [!WARNING]
> **高风险不可逆破坏性操作警示**
> 
> 数据留存策略的执行将永久彻底物理擦除或不可逆脱敏超期数据。在开启全自动定时巡检之前必须完成合规复核。

## 数据留存策略自动化核验与处置流程

自动化留存巡检引擎按既定周期全表扫描，依据预置的合规时间阈值客观评估各数据行的时间跨度。

```mermaid
graph TD
    trigger(["定时调度触发"])
    %% trigger: 周期性后台作业引擎自动唤起数据留存策略的合规性评估。
    fetch(["拉取有效策略"])
    %% fetch: 查询当前租户下处于生效状态的数据留存策略与辖区监管配置文件。
    loop{{"事务分批迭代"}}
    %% loop: 以事务安全的受控批次循环遍历所有到达过期生命周期的实体数据。
    execution(["保留执行"])
    %% execution: 销毁操作的审计跟踪
    anonymizers(["智能脱敏引擎"])
    %% anonymizers: 对敏感个人信息实施密码学掩码遮蔽或不可逆单向散列脱敏。
    destruct(["物理销毁作业"])
    %% destruct: 对已超过最长法定期限的数据执行级联硬删除与物理存储清理。
    complete(["周期执行收尾"])
    %% complete: 汇总本次周期执行状态、刷新监控指标并原子化释放并发同步锁。
    audit(["防篡改审计日志"])
    %% audit: 向不可篡改的合规审计凭据流追加本次销毁执行的数字凭证。
    trigger -->|"调度至拉取策略"| fetch
    fetch -->|"策略至分批迭代"| loop
    loop -->|"分批至执行作业"| execution
    execution -->|"执行至智能脱敏"| anonymizers
    anonymizers -->|"脱敏至物理销毁"| destruct
    destruct -->|"销毁至周期收尾"| complete
    complete -->|"收尾至审计记账"| audit
```

## 过期操作

当保留期满时，SCRIPE应用两种操作之一：

| 处置动作类型 | 动作原理说明 | 标准应用场景 |
| --- | --- | --- |
| Hard Delete | 从物理底层持久化存储中永久抹除匹配记录及其级联依赖数据。 | 法定强制清除要求、临时中间缓存文件、已失效的短期会话数据。 |
| Soft Delete | 将记录标记为已失效并在日常运营查询中过滤排除，同时完整保留审计轨迹。 | 涉及法定诉讼保全或需要优雅注销业务账户的核心领域实体。 |
| Anonymize | 擦除个人身份标识信息并以假名令牌替换，同时保留统计聚合指标。 | 企业财务审计流水、运营分析度量事件、订单消费记录、结算清单。 |

## 数据留存策略服务注册与装配

通过依赖注入容器装配自定义留存估值器，并注册基于 Hangfire 的可靠定时循环作业。

<!-- RetentionEnforcementJob.cs -->
```csharp
public class RetentionEnforcementJob : IAutoRegisteredJob
{
    public string JobId => "compliance-retention-enforcement";
    public string CronExpression => "0 2 * * *"; // Run daily at 2 AM

    public async Task ExecuteAsync(CancellationToken ct)
    {
        var policies = await _dbContext.RetentionPolicies
            .Where(p => p.IsActive)
            .ToListAsync(ct);
            
        foreach (var policy in policies)
        {
            var execution = new RetentionExecution { PolicyId = policy.Id };
            try
            {
                var affectedCount = await _retentionExecutor.ExecutePolicyAsync(policy, ct);
                execution.Status = ExecutionStatus.Completed;
                execution.RecordsAffected = affectedCount;
            }
            catch (Exception ex)
            {
                execution.Status = ExecutionStatus.Failed;
                execution.ErrorMessage = ex.Message;
            }
            await _dbContext.RetentionExecutions.AddAsync(execution, ct);
        }
        await _dbContext.SaveChangesAsync(ct);
    }
}
```

## 数据留存核心领域模型

支持高度灵活配置的留存基线，精确指定目标业务实体、有效保留天数以及处置动作（匿名化脱敏或物理销毁）。

| 属性字段 | 数据类型 | 定义数据保留期和自动过期操作（删除或匿名化），以遵守GDPR第5(1)(e)条。 |
| --- | --- | --- |
| TenantId | Guid | 该数据留存策略规则所属的特定租户工作空间标识。 |
| RegulationProfileId | Guid | 统筹管辖该留存策略的法域监管合规基线配置标识。 |
| Name | String | 当前留存策略规则的业务命名陈述。 |
| Description | String? | 留存策略规则的法务合规背景依据与业务适用范围详细说明。 |
| Category | Enum | 受该留存生命周期计划管辖的目标个人数据类别。 |
| RetentionDays | Int32 | 触发预定处置动作前默认允许保留的天数周期。 |
| MinRetentionDays | Int32 | 在法定允许执行销毁操作前必须满足的最短留存保全底线天数。 |
| MaxRetentionDays | Int32 | 依据数据最小化与留存限制原则所允许保留的最长法定期限上限天数。 |
| ExpiryAction | String | 达到有效期限后系统自动执行的处置操作（硬删除、软删除或数据脱敏）。 |
| NextEvaluationAt | DateTime | 系统计划执行下一次自动化规则扫描评估的未来时间戳。 |
| IsActive | Boolean | 该数据留存策略规则当前是否处于后台调度器活跃执行状态。 |

## API端点

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/compliance/retention` | 获取当前租户所有已配置的数据留存策略与定时处置计划列表。 | AdminOnly | `compliance_retention.view` |
| `PUT` | `/api/v1/compliance/retention/{id}` | 更新留存天数阈值、到期处置动作类型或启用/停用激活状态。 | AdminOnly | `compliance_retention.manage` |
| `GET` | `/api/v1/compliance/retention/executions` | 调阅历史数据留存处置执行记录明细及物理清理的数据记录总量。 | AdminOnly | `compliance_retention.view` |

---

## See Also

- [合规模块](../../technical-docs/18-module-compliance)
- [后台任务 (Background Jobs)](../../technical-docs/23-infrastructure)

