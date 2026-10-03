# 插件 SDK 开发参考

宿主与插件双向通信 SDK 全面参考文档：PluginBridge 核心通信层、消息类型规范、桥接服务类与 Tier 1/2 开发指南。

Plugin SDK 为 SCRIPE 宿主平台与插件前端之间提供了一体化的双向通信与安全隔离基础设施。

> [!NOTE]
> **SDK 源码路径**
> 
> SDK 位于 src/core/plugins/ 目录，通信协议层采用原生 postMessage 协议，完全不依赖特定前端框架。

## 通信消息协议规范

宿主与插件之间的所有通信均基于严格强类型的消息联合体，防止结构偏差。

<!-- types.ts -->
<!-- highlight lines: 2, 9 -->
```typescript
// Messages the HOST sends TO the plugin iframe
type HostToPluginMessage =
  | { type: "THEME_UPDATE";     payload: { mode: "dark"|"light"; accent: string; direction: "ltr"|"rtl" } }
  | { type: "AUTH_TOKEN";       payload: { accessToken: string; expiresAt: number } }
  | { type: "LANGUAGE_CHANGE";  payload: { language: "en"|"ar"; direction: "ltr"|"rtl" } }
  | { type: "TENANT_CONTEXT";   payload: { tenantId: string; tenantName: string; features: string[] } }
  | { type: "NAVIGATE_CONFIRMED"; payload: { path: string } }
  | { type: "PLUGIN_EVENT";     payload: { eventType: string; data: unknown } };

// Messages the PLUGIN sends TO the host
type PluginToHostMessage =
  | { type: "READY" }
  | { type: "NAVIGATE_REQUEST"; payload: { path: string } }
  | { type: "TOAST";            payload: { variant: "success"|"error"|"warning"|"info"; title: string; message?: string } }
  | { type: "RESIZE";           payload: { height: number } }
  | { type: "AUTH_TOKEN_REQUEST" }
  | { type: "OPEN_DIALOG";      payload: { title: string; content: string } }
  | { type: "CLOSE";            payload?: { reason?: string } };
```

## PluginBridge 底层通道

PluginBridge 负责低阶通信调度，并对每次收发严格校验 event.origin 防止跨站冒用。

<!-- PluginBridge usage -->
```typescript
const iframeRef = useRef<HTMLIFrameElement>(null);
const bridge = new PluginBridge("https://plugin.example.com", iframeRef);

bridge.mount(); // starts listening to window messages

const unsub = bridge.onMessage((msg) => {
  if (msg.type === "READY") console.log("Plugin loaded!");
  if (msg.type === "TOAST") showToast(msg.payload);
});

bridge.send({ type: "THEME_UPDATE", payload: { mode: "dark", accent: "#6366f1", direction: "ltr" } });

// Cleanup
bridge.unmount();
unsub();
```

## PluginFrame 容器组件

在安全的沙箱 iframe 中渲染 Tier 2 插件，自动响应 READY、RESIZE 及路由导航消息。

<!-- PluginFrame usage -->
```tsx
import { PluginFrame } from "@core/plugins/plugin-sdk/PluginFrame";

<PluginFrame
  pluginKey="my-tier2-plugin"
  frontendUrl="https://plugin.example.com/ui"
  installationId={installationId}
  className="min-h-[500px]"
/>
```

## 独立沙箱安全受控运行环境

为第三方代码开辟的隔离运行沙箱，在 CPU 算力占用、内存用量、外部网络调用及系统特权上实施硬性封顶约束。

```mermaid
graph TD
    hostFrame["Iframe 沙箱挂载"]
    %% hostFrame: 在父级应用视口中初始化具备源级隔离能力的安全沙箱容器。
    postMessageReady(["PostMessage 握手"])
    %% postMessageReady: 在父子窗口间建立双向通信协议并强制校验消息源域名合法性。
    tokenRequest(["受限访问令牌"])
    %% tokenRequest: 签发严格限定于已授权权限范围内的短期有效 OAuth 凭证。
    gatewayCall{{"租户网关代理"}}
    %% gatewayCall: 将插件发起的 API 请求透明路由至具备速率限制的租户反向代理。
    sandboxCheck["沙箱策略强制约束"]
    %% sandboxCheck: 通过严格的 CSP 及 iframe sandbox 属性杜绝任何非授权越权访问。
    logEvent(["执行度量与审计"])
    %% logEvent: 向只增审计流水管道持久化记账记录安全事件与执行性能指标。
    hostFrame -->|"挂载至握手"| postMessageReady
    postMessageReady -->|"握手至签发令牌"| tokenRequest
    tokenRequest -->|"令牌至网关代理"| gatewayCall
    gatewayCall -->|"代理至沙箱检验"| sandboxCheck
    sandboxCheck -->|"检验至审计记账"| logEvent
```

## 桥接服务类

针对主题、身份凭证、路由和提示通知分别封装专用桥接类。

| 类名 | 核心职责 | 处理消息 |
| --- | --- | --- |
| PluginThemeSync | 同步宿主主题风格（浅深色模式、强调色、排版方向）至插件 iframe | THEME_UPDATE |
| PluginAuthRelay | 在插件请求鉴权时分发细粒度限定作用域的短期访问令牌 | AUTH_TOKEN_REQUEST → AUTH_TOKEN |
| PluginNavigationBridge | 允许插件在沙箱内部触发外部宿主界面的路由跳转 | NAVIGATE_REQUEST → NAVIGATE_CONFIRMED |
| PluginToastBridge | 将插件内部产生的通知推送转发至宿主全局 Toast 消息总线 | TOAST |

<!-- Mounting all relays -->
```typescript
const navBridge   = new PluginNavigationBridge(bridge, (path) => router.push(path));
const toastBridge = new PluginToastBridge(bridge, { success, error, info, warning });
const authRelay   = new PluginAuthRelay(bridge, () => fetchScopedToken(installationId));

navBridge.mount();
toastBridge.mount();
authRelay.mount();

// On unmount:
return () => { navBridge.unmount(); toastBridge.unmount(); authRelay.unmount(); };
```

## PluginHostProvider 宿主上下文

集中管理并提供所有插件桥接与消息中继能力的 React 上下文提供者。

<!-- PluginHostProvider setup -->
```tsx
import { PluginHostProvider } from "@core/plugins/plugin-host/PluginHostProvider";

// In your root layout or plugin page:
<PluginHostProvider getPluginToken={(installationId) => fetchPluginToken(installationId)}>
  <PluginFrame ... />
</PluginHostProvider>

// Inside a child component:
const { createBridgeFor, syncTheme, mountRelays } = usePluginHostContext();
```

## PluginEventBus 进程总线

宿主内部进程级事件总线，用于插件全生命周期事件广播。

<!-- PluginEventBus -->
```typescript
import { pluginEventBus } from "@core/plugins/plugin-sdk/PluginEventBus";

// Subscribe anywhere
const unsub = pluginEventBus.on<{ installationId: string }>("plugin.activated", (data) => {
  console.log("Plugin activated:", data.installationId);
});

// Emit from lifecycle handlers
pluginEventBus.emit("plugin.activated", { installationId: "abc-123" });

// Cleanup
unsub();
```

## Tier 1 进程内高性能插件开发

Tier 1 插件在后端借助 IPluginStartup 无缝装配，在前端依托 Module Federation 共享主工程 React 运行实例。

#### modules.plugins.sdk.tab1Backend

```csharp
// Implement IPluginStartup in your plugin project
public class MyPluginStartup : IPluginStartup
{
    public void ConfigureServices(IServiceCollection services, IConfiguration config)
    {
        services.AddScoped<IMyService, MyService>();
    }

    public void Configure(IApplicationBuilder app, IWebHostEnvironment env)
    {
        // optional middleware
    }
}
```

#### modules.plugins.sdk.tab1Frontend

```tsx
// Expose your component via Module Federation
/**
 * Exported function defining parameters and fields for my plugin configurations.
 */
export default function MyPlugin({ installationId }: { installationId: string }) {
  return <div>Tier 1 Plugin — {installationId}</div>;
}

// webpack.config.js
new ModuleFederationPlugin({
  name: "my_plugin",           // workspaceKey with underscores
  filename: "remoteEntry.js",
  exposes: { "./Plugin": "./src/Plugin" },
  shared: { react: { singleton: true, requiredVersion: "^19.0.0" } },
})
```

#### modules.plugins.sdk.tab1Host

```tsx
import { ModuleFederationLoader } from "@core/plugins/tier1/ModuleFederationLoader";

<ModuleFederationLoader
  pluginKey="my-plugin"
  baseUrl="https://my-plugin.internal"
  installationId={installationId}
/>
```

## Tier 2 浏览器安全沙箱插件开发

Tier 2 插件为部署在独立域名的自治 Web 应用，宿主通过隔离 iframe 挂载并通过 postMessage 握手通信。

<!-- Tier 2 iframe contract -->
<!-- highlight lines: 1, 4, 7, 20, 23, 26 -->
```typescript
// 1. Announce readiness (required — host shows skeleton until received)
window.parent.postMessage({ type: "READY" }, "*");

// 2. Request a scoped auth token
window.parent.postMessage({ type: "AUTH_TOKEN_REQUEST" }, "*");

// 3. Listen for host messages (ALWAYS validate origin)
window.addEventListener("message", (event) => {
  if (event.origin !== "https://your-scripe-host.com") return;

  const msg = event.data;
  if (msg.type === "AUTH_TOKEN") {
    myApiClient.setToken(msg.payload.accessToken);
  }
  if (msg.type === "THEME_UPDATE") {
    document.documentElement.dataset.theme = msg.payload.mode;
    document.dir = msg.payload.direction;
  }
});

// 4. Trigger host notifications
window.parent.postMessage({ type: "TOAST", payload: { variant: "success", title: "Saved!" } }, "*");

// 5. Request internal navigation (only "/" prefix allowed)
window.parent.postMessage({ type: "NAVIGATE_REQUEST", payload: { path: "/plugins/installed" } }, "*");

// 6. Resize the container
window.parent.postMessage({ type: "RESIZE", payload: { height: 800 } }, "*");
```

## 独立数据持久化存储 API

为 Tier 2 插件开辟按安装实例与命名空间物理隔离的键值存储空间，单个键值数据上限严格限制为 64KB。

> [!WARNING]
> **数据读写频率限制规则警示**
> 
> 所有数据存取请求均由 Tier 2 网关代为代理执行，并严格计入每个插件实例每分钟 60 次的调用阈值之内。

<!-- Data Store API -->
```http
# Upsert a key (max 64KB value)
PUT /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
X-Plugin-Api-Key: {your-api-key}
Content-Type: application/json
Body: { "value": "{\"language\":\"en\"}" }

# Read all keys in namespace
GET /api/v1/plugin-api/v1/data/{installationId}/{namespace}

# Delete a key
DELETE /api/v1/plugin-api/v1/data/{installationId}/{namespace}/{key}
```

---

## See Also

- [插件系统技术架构概览](../../technical-docs/19-module-plugins)
- [前端架构](../../technical-docs/02-architecture)

