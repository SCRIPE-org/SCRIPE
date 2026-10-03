# 主体智能去重与安全合并引擎

语音模糊匹配算法、置信度多维评分及无损安全合并执行。

去重引擎快速识别因线上预约、现场散客登记及APP登录产生的冗余重客档案。

> [!WARNING]
> **非破坏性数据无损合并**
> 
> 合并两份档案时，所有历史预订、账单与活动记录平滑重定向至主档，副档安全归档。

## 模糊匹配多维评分算法

融合编辑距离、手机号归一化、邮箱散列及出生日期交叉对比的多因子评分。

## 主档裁定与冲突字段合并流

引导式仲裁处理界面，允许运营专员逐项审视冲突字段并最终确定留存值。

## 去重与合并管理API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/party-kernel/merge-candidates` | 查询系统识别出的疑似重复客户档案对 | Bearer JWT | `parties.merge.view` |
| `POST` | `/api/v1/party-kernel/merge-candidates/{id}/merge` | 将副档安全合并至确认保留的主档案 | Bearer JWT | `parties.merge.execute` |

---

## See Also

- [Party Kernel 模块](../../technical-docs/10-module-party-kernel)
- [多态参与者模型与全渠道联系人管理](../../technical-docs/10-module-party-kernel)

