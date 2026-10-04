# 班次排班与可用性矩阵

排班轮转模型、加班合规预警、自助换班流转及工时法规管控。

排班系统实现多网点场馆的人员精细化调度，确保教练执教资格精准匹配课程标准。

> [!NOTE]
> **劳动法规与合规约束引擎**
> 
> 自动规则全面防范时间冲突、超长连续工作时长并严格保障法定休息间隔。

## 周度排班表可视化生成

直观排班网格精准映射员工可用工时、场馆运营时段与已确认预订项目。

## 班次调换与休假审批流

员工自助发起请假申请、提报可用空闲时段及向同资质同事申请换班。

## 班次排班接口API

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `GET` | `/api/v1/hrms/staff-availabilities` | 查询指定时间范围内的员工可用状态 | Bearer JWT | `hrms.shifts.view` |
| `POST` | `/api/v1/hrms/staff-assignments` | 将员工正式指派到排定班次或专项课程 | Bearer JWT | `hrms.shifts.manage` |

---

## See Also

- [HRMS 模块](../../technical-docs/09-module-hrms)
- [员工目录与能力素质框架](../../technical-docs/09-module-hrms)

