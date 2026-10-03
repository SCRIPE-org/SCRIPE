# 专业资质认证与合规跟踪

执教资格证、CPR急救认证、合规背调有效期及到期前置预警机制。

认证跟踪系统确保所有在岗教练与服务人员始终持有合法有效的行业执业凭证。

> [!WARNING]
> **不间断安全合规保障**
> 
> 在执业证书到期前60天、30天及7天主动向管理人员推送合规预警通知。

## 凭证资质审查流转管线

电子材料上传、行政审查归档及权威外部资质名录接口核验。

## 证书到期自动化熔断预警

计划任务通知及排班熔断锁，自动从执教排班候选列表中剥离资质过期人员。

## 资质认证管理API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/certifications` | 查询员工持有资质及到期有效状态列表 | Bearer JWT | `hrms.certifications.view` |
| `POST` | `/api/v1/hrms/certifications` | 录入包含核验凭证的新资质证书 | Bearer JWT | `hrms.certifications.manage` |

---

## See Also

- [HRMS 模块](../../technical-docs/09-module-hrms)
- [员工目录与能力素质框架](../../technical-docs/09-module-hrms)

