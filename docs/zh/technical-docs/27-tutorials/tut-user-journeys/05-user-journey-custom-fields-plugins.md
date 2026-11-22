# 自定义字段与插件旅程

关于使用动态加密自定义字段扩展平台实体并在沙箱中注册插件的完整教程。

了解如何在运行时动态修改数据模型而无需数据库停机，并打包模块化插件扩展。

> [!TIP]
> **模式安全保障**
> 
> 动态自定义字段值存储在加密的 JSON 文档中，并具有 JSON Schema 结构验证。

## 步骤 1：定义自定义字段元数据

创建包含数据类型、验证规则、加密标记和租户可见性的自定义字段定义。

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

## 步骤 2：实体模式扩展与动态表单渲染

将自定义属性绑定到场地或预约等核心实体，在 Studio 中自动渲染交互式 UI 表单。

## 步骤 3：插件架构与沙箱注册

编写独立的插件包，公开扩展点、UI 微件和 AstraFlow 事件挂钩。

## 步骤 4：生命周期钩子与安全 WebAssembly 执行

在隔离的 WebAssembly 沙箱中安全执行插件业务逻辑，并施加受限系统权限。

<!-- Node.js Webhook Receiver (HMAC-SHA256 Verification) -->
```typescript
import crypto from "crypto";

/**
 * Documentation for verifyScripeWebhook
 */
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

