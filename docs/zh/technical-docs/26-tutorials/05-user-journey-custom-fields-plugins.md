# SCRIPE 扩展：自定义字段与应用市场插件

使用 EAV 自定义字段无缝扩展实体模型，并从应用市场一键安装沙箱插件。

无需改动后端代码即可通过 EAV 引擎扩展字段，并安装经过安全审查的第三方插件。

> [!TIP]
> **零停机平滑扩展**
> 
> 自定义字段修改实时生效于用户界面与 API 接口，无需执行数据库迁移更新。

## 步骤 1：定义字段分组与数据类型

为预约订单、会员档案等核心实体挂载文本、数值、日期或枚举选择字段。

<!-- Custom Field Definition (POST /api/v1/custom-fields/definitions) -->
```json
{
  "targetEntity": "Venue.Reservation",
  "name": "EmergencyContactPhone",
  "labelKey": "custom.reservation.emergencyPhone",
  "valueType": "Text",
  "isRequired": true,
  "isEncrypted": true,
  "validationRegex": "^\\+?[1-9]\\d{1,14}$",
  "fieldGroupId": "fg_safety_protocol"
}
```

## 步骤 2：字段校验规则与 AES-256 加密

配置正则表达式模式匹配、必填约束，并对敏感商业数据启用字段级加密。

## 步骤 3：发现并安装应用市场插件

浏览插件市场目录，审核应用安全权限并一键完成扩展功能的部署安装。

## 步骤 4：Webhook 集成与实时事件订阅

通过订阅平台实时 Webhook 事件连接外部系统，内置 HMAC 数字签名校验。

<!-- Node.js Webhook Receiver (HMAC-SHA256 Verification) -->
```typescript
import crypto from "crypto";

export function verifyScripeWebhook(
  rawBody: string,
  signatureHeader: string,
  signingSecret: string
): boolean {
  const computedHash = crypto
    .createHmac("sha256", signingSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  return crypto.timingSafeEqual(
    Buffer.from(computedHash, "utf8"),
    Buffer.from(signatureHeader, "utf8")
  );
}
```

---

## See Also

- [自定义字段模块](../../modules/custom-fields/custom-fields-overview)
- [插件系统技术架构概览](../../modules/plugins/plugins-overview)
- [Webhook 系统](../../technical-docs/14-module-integrations)

