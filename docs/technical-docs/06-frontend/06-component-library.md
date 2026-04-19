---
title: "Component Library"
description: "shadcn/ui foundation, cn() utility, GenericSelect, theme system, and component placement rules."
category: "frontend"
order: 6
last_updated: "2026-02-20"
lang: "en"
slug: "frontend/component-library"
health_score: 60
health_grade: "Good"
---

# Component Library

shadcn/ui foundation, cn() utility, GenericSelect, theme system, and component placement rules.

NEXORA's UI is built on shadcn/ui  a collection of accessible, customizable components. All shared components live in @core/ui/ and are extended with the cn() utility for conditional class merging.

## shadcn/ui Foundation

shadcn/ui provides unstyled, accessible component primitives (Button, Input, Select, Dialog, etc.) that are installed directly into the project. This gives full control over styling and behavior.

| Category | Components | Location |
| --- | --- | --- |
| Form Inputs | Input, Textarea, Select, Checkbox, Switch, Radio, Slider | @core/ui/ |
| Layout | Card, Separator, Tabs, Accordion, Sheet, ScrollArea | @core/ui/ |
| Feedback | Alert, Toast, Badge, Progress, Skeleton | @core/ui/ |
| Overlay | Dialog, Popover, Tooltip, DropdownMenu, ContextMenu | @core/ui/ |
| Navigation | Breadcrumb, Pagination, Command, NavigationMenu | @core/ui/ |
| Data Display | Table, Avatar, Calendar | @core/ui/ |
| Custom | GenericSelect, ColorPicker, FilePicker, DateRangePicker | @core/ui/ (extended) |

## Component Architecture

<!-- Component Architecture Pattern — cn() utility -->
```typescript
// @core/ui/lib/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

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

## GenericSelect Component

GenericSelect is a custom tree-select component that supports hierarchical data, search, multi-select, and lazy loading. It's used for role, permission, and tenant selection throughout the admin panel.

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

## Theme System

<!-- CSS Variables — Dark/Light Theme System -->
```css
:root {
  /* Light theme tokens */
  --background: 0 0% 100%;
  --foreground: 240 10% 3.9%;
  --card: 0 0% 100%;
  --card-foreground: 240 10% 3.9%;
  --primary: 240 5.9% 10%;
  --primary-foreground: 0 0% 98%;
  --secondary: 240 4.8% 95.9%;
  --muted: 240 4.8% 95.9%;
  --accent: 240 4.8% 95.9%;
  --destructive: 0 84.2% 60.2%;
  --border: 240 5.9% 90%;
  --ring: 240 5.9% 10%;
  --radius: 0.5rem;
}

.dark {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  --card: 240 10% 3.9%;
  --primary: 0 0% 98%;
  --primary-foreground: 240 5.9% 10%;
  --muted: 240 3.7% 15.9%;
  --border: 240 3.7% 15.9%;
}
```

## Component Categories

### 📝 Form Components

[frontend.componentLibrary.formsDesc]

### 📊 Chart Components

[frontend.componentLibrary.chartsDesc]

### 🎨 Layout Components

[frontend.componentLibrary.layoutDesc]

### 🔔 Feedback Components

[frontend.componentLibrary.feedbackDesc]

### 📱 Responsive Design

[frontend.componentLibrary.responsiveDesc]

### ♿ Accessibility

[frontend.componentLibrary.a11yDesc]

## Component Placement Rules

| Location | Purpose | Examples |
| --- | --- | --- |
| @core/ui/ | Shared, generic, reusable across all modules | Button, Input, Dialog, Toast |
| @core/ui/ (extended) | Generic but complex; module-agnostic | GenericSelect, DataTable, FormDialog |
| @modules/{name}/components/ | Domain-specific, only this module uses | AdminCard, TenantBadge, RolePicker |
| src/app/{route}/ | Route-specific tiny client fragments only | DarkModeToggle (extracted for SSR) |

> [!WARNING]
> NEVER place business components in src/app/. Only routing connectors (page.tsx, layout.tsx) belong there. All UI components go in @core/ui/ (shared) or @modules/{name}/components/ (module-specific).

---

## See Also

- [CRUD System](../../technical-docs/06-frontend)
- [Localization (i18n)](../../technical-docs/06-frontend)
- [Frontend Architecture](../../technical-docs/02-architecture)

