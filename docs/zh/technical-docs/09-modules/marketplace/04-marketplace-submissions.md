# 应用上架申请

开发者资料设置、列表创建和审核工作流。

第三方开发者可以入驻、注册资料并提交应用列表以进行沙箱验证。

## 申请端点

开发者入驻和申请由 DeveloperProfileController 和 AppSubmissionController 管理。

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|------|------------|
| `POST` | `/api/v1/marketplace/developers/profile` | 创建或更新开发者账户详情 | AdminOnly | `marketplace.developers.profile` |
| `POST` | `/api/v1/marketplace/submissions` | 创建新的应用申请记录并上传资源 | AdminOnly | `marketplace.listings.create` |
| `GET` | `/api/v1/marketplace/submissions` | 获取已登录开发者的活动申请历史记录 | AdminOnly | `marketplace.listings.view` |
| `POST` | `/api/v1/marketplace/submissions/{id}/approve` | 管理员端点，用于批准申请并发布到目录 | AdminOnly | `marketplace.listings.approve` |
| `POST` | `/api/v1/marketplace/submissions/{id}/reject` | 管理员端点，用于拒绝申请并提供反馈建议 | AdminOnly | `marketplace.listings.approve` |

## 申请生命周期

所有列表申请都通过一个受保护的审核管道进行。

### Step 1: 入驻流程

开发者注册个人资料、设置付款条款并配置沙箱环境。

### Step 2: 列表创建

开发者定义应用名称、描述、标签、定价、截图和安全详情。

### Step 3: 沙箱验证

SCRIPE 管理员在安全的租户沙箱中测试集成，以验证安全合规性。

### Step 4: 发布到目录

批准后，系统生成列表、设置价格引用并发布到全局目录。

---

## See Also

- [应用市场概述](../../technical-docs/09-modules/marketplace)
- [应用目录](../../technical-docs/09-modules/marketplace)
- [应用市场财务](../../technical-docs/09-modules/marketplace)

