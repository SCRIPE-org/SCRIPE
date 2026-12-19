# 组件库 (Component Library)

shadcn/ui 基石，全局样式合成 cn() 与 GenericSelect 的应用。

基于 shadcn/ui 建设企业级平台统一交互体验的核心复用层。

## shadcn/ui 基础

源码级引入的组件，让我们拥有 100% 的样式掌控度。

| Category | Components | Location |
| --- | --- | --- |
| Form Inputs | Input, Textarea, Select, Checkbox, Switch, Radio, Slider | @core/ui/ |
| Layout | Card, Separator, Tabs, Accordion, Sheet, ScrollArea | @core/ui/ |
| Feedback | Alert, Toast, Badge, Progress, Skeleton | @core/ui/ |
| Overlay | Dialog, Popover, Tooltip, DropdownMenu, ContextMenu | @core/ui/ |
| Navigation | Breadcrumb, Pagination, Command, NavigationMenu | @core/ui/ |
| Data Display | Table, Avatar, Calendar | @core/ui/ |
| Custom | GenericSelect, ColorPicker, FilePicker, DateRangePicker | @core/ui/ (extended) |

## 组件的复用设计

<!-- Component Architecture Pattern — cn() utility -->
```typescript
// @core/ui/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Exported function defining parameters and fields for cn configurations.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Usage in any component:
<button className={cn(
  "px-4 py-2 rounded-md font-medium",
  variant === "primary" && "bg-primary text-white",
  variant === "secondary" && "bg-secondary text-secondary-foreground",
  disabled && "opacity-50 cursor-not-allowed",
  className  // Allow consumer overrides
)} />
```

## GenericSelect 复合组件

一个带有搜索、分页防抖拉取的高性能层级树状下拉框，应用于关联租户和角色等复杂场景。

<!-- GenericSelect — Usage Examples -->
```tsx
// Simple flat select
<GenericSelect
  options={roles}
  value={selectedRoleId}
  onChange={setSelectedRoleId}
  getLabel={(r) => r.name}
  getValue={(r) => r.id}
  placeholder={t("selectRole")}
  searchable
/>

// Hierarchical tree select (tenants)
<GenericSelect
  options={tenants}
  value={selectedTenantId}
  onChange={setSelectedTenantId}
  getLabel={(t) => t.name}
  getValue={(t) => t.id}
  getChildren={(t) => t.children}
  getParentId={(t) => t.parentTenantId}
  mode="tree"
  searchable
  placeholder={t("selectTenant")}
/>

// Multi-select (permissions)
<GenericSelect
  options={permissions}
  value={selectedPermIds}
  onChange={setSelectedPermIds}
  getLabel={(p) => p.name}
  getValue={(p) => p.id}
  getGroup={(p) => p.category}
  mode="multi"
  searchable
/>
```

## 主题系统 (Theme)

<!-- brand.ts — SCRIPE Relay vNext Brand Design Tokens -->
```typescript
export const BRAND_TOKENS = {
  bg: {
    base: "#050506",
    panel: "rgba(21,23,25,0.86)",
    card: "linear-gradient(180deg, rgba(21,23,25,.86), rgba(13,13,14,.92))",
    glass: "rgba(13,13,14,0.85)",
  },
  gradient: {
    // Solid Signal Lime, not a gradient — DESIGN.md bans gradient CTAs.
    cta: "linear-gradient(135deg, #C6FF00 0%, #C6FF00 100%)",
    page: "radial-gradient(140% 90% at 25% 25%, #151719 0%, #0D0D0E 40%, #050506 80%, #030304 100%)",
  },
  palette: {
    signal: "#C6FF00",
    ink: "#0D0D0E",
    void: "#050506",
    carbon: "#151719",
    graphite: "#3F4347",
    mineral: "#D7D8D6",
  }
};

/**
 * Documentation for module export
 */
export const DARK_THEME = {
  surface: "#050506",
  surfaceRaised: "rgba(21,23,25,0.86)",
  borderCard: "1px solid rgba(198,255,0,0.18)",
  gradientPage: "radial-gradient(140% 90% at 25% 25%, #151719 0%, #0D0D0E 40%, #050506 80%, #030304 100%)",
  gradientCta: "linear-gradient(135deg, #C6FF00 0%, #C6FF00 100%)",
  shadowCard: "0 25px 50px -12px rgba(13,13,14,.5)"
};

/**
 * Documentation for module export
 */
export const LIGHT_THEME = {
  surface: "#F7F8F5",
  surfaceRaised: "#FFFFFF",
  borderCard: "1px solid rgba(76,98,0,0.18)",
  gradientPage: "radial-gradient(140% 90% at 25% 25%, #F7F8F5 0%, #EEF0EB 40%, #FFFFFF 80%, #FFFFFF 100%)",
  gradientCta: "linear-gradient(135deg, #C6FF00 0%, #C6FF00 100%)",
  shadowCard: "0 4px 24px -4px rgba(13,13,14,0.12), 0 1px 3px rgba(0,0,0,0.06)"
};
```

<!-- dom-applicator.ts — Custom Settings Root DOM Sync -->
```typescript
export function applySettingsToDOM(settings: Settings): void {
  if (typeof document === "undefined") return;

  requestAnimationFrame(() => {
    const root = document.documentElement;

    // Flush settings as data-attributes (e.g. data-theme="blue", data-button-style="modern")
    for (const [key, attr] of Object.entries(DATA_ATTR_MAP)) {
      const value = settings[key as keyof Settings];
      root.setAttribute(attr, typeof value === "boolean" ? value.toString() : String(value));
    }

    // Set computed HSL/measure values
    root.style.setProperty("--font-size-base", FONT_SIZE_MAP[settings.fontSize] || "18px");
    root.style.setProperty("--spacing-unit", SPACING_MAP[settings.spacingSize] || "1rem");
    root.style.setProperty("--border-radius", BORDER_RADIUS_MAP[settings.borderRadius] || "0.5rem");
  });
}
```

<!-- globals.css & tailwind.config.js Bindings -->
```css
/* Binds dynamic HSL parameters for compile-time compilation */
:root {
  --background: 0 0% 100%;
  --primary: 74 100% 50%; /* Signal Lime */
  --border: 240 5.9% 90%;
}
.dark {
  --background: 240 10% 3.9%;
  --primary: 74 100% 50%; /* Signal Lime — invariant across themes */
}

/* Tailwind maps class styles directly to HSL variables */
colors: {
  background: "hsl(var(--background))",
  primary: {
    DEFAULT: "hsl(var(--primary))",
    foreground: "hsl(var(--primary-foreground))"
  }
}
```

## 组件类别

### 📝 表单原子组件

符合无障碍标准的表单原子组件，开箱自带完善的错误状态感知与多语言能力。

### 📊 统计及图表组件 (Charts)

高帧率、自适应深浅色主题的数据可视化套件，专为运营监控大屏与日聚合报表量身定制。

### 🎨 布局控制组件

自适应响应式布局容器与栅格排版体系，严格契合现代人机工程学交互规范。

### 🔔 反馈及通知组件

非侵入式轻量 Toast 提示、操作二次确认弹框、加载进度条以及骨架屏占位组件。

### 📱 响应式设计

移动端优先设计与触摸屏自适应交互，确保在各规格移动端与桌面设备上操作顺畅。

### ♿ 无障碍访问 (A11y)

严格遵从 WCAG 2.1 AA 无障碍可访问性技术标准，全量支持键盘无障碍导航、ARIA 语义及高对比度模式。

## 组件的绝对安放规则

| Location | Purpose | Examples |
| --- | --- | --- |
| @core/ui/ | Shared, generic, reusable across all modules | Button, Input, Dialog, Toast |
| @core/ui/ (extended) | Generic but complex; module-agnostic | GenericSelect, DataTable, FormDialog |
| @modules/{name}/components/ | Domain-specific, only this module uses | AdminCard, TenantBadge, RolePicker |
| src/app/{route}/ | Route-specific tiny client fragments only | DarkModeToggle (extracted for SSR) |

> [!WARNING]
> 永远不得在 src/app/ (Vite + TanStack Router 路由核心) 内存放独立的业务逻辑或提取的组件代码。

---

## See Also

- [CRUD 系统](../../technical-docs/25-frontend)
- [本地化 (i18n)](../../technical-docs/25-frontend)
- [前端架构](../../technical-docs/02-architecture)

