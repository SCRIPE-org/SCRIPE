# Biblioteca de Componentes

Integración de shadcn/ui, fusión mediante utilidades cn() y reglas organizativas.

Garantiza que toda la plataforma visual tenga un diseño corporativo cohesivo sin reinventar la rueda.

## Fundación shadcn/ui

Componentes crudos instalados e inyectados para tener absoluto dominio del renderizado nativo.

| Category | Components | Location |
| --- | --- | --- |
| Form Inputs | Input, Textarea, Select, Checkbox, Switch, Radio, Slider | @core/ui/ |
| Layout | Card, Separator, Tabs, Accordion, Sheet, ScrollArea | @core/ui/ |
| Feedback | Alert, Toast, Badge, Progress, Skeleton | @core/ui/ |
| Overlay | Dialog, Popover, Tooltip, DropdownMenu, ContextMenu | @core/ui/ |
| Navigation | Breadcrumb, Pagination, Command, NavigationMenu | @core/ui/ |
| Data Display | Table, Avatar, Calendar | @core/ui/ |
| Custom | GenericSelect, ColorPicker, FilePicker, DateRangePicker | @core/ui/ (extended) |

## Arquitectura de Componentes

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

## Componente GenericSelect

Nuestro propio selector multinivel con paginación optimizada para enormes catálogos de datos corporativos.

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

## Sistema de Tema (Theming)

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

## Categorías de Componentes

### 📝 Componentes de Formulario

Elementos de formulario accesibles y validados con gestión nativa de errores e internacionalización.

### 📊 Componentes Analíticos (Gráficos)

Componentes visuales eficientes y adaptables a temas para paneles operativos.

### 🎨 Componentes de Diseño (Layout)

Contenedores adaptables y sistemas de cuadrícula conformes a la ergonomía digital moderna.

### 🔔 Componentes de Feedback

Notificaciones emergentes no intrusivas, diálogos modales de confirmación y esqueletos de carga.

### 📱 Diseño Responsivo

Diseño optimizado para móviles y pantallas táctiles con adaptabilidad total a cualquier factor de forma.

### ♿ Accesibilidad (A11y)

Conformidad estricta con WCAG 2.1 AA con navegación por teclado, atributos ARIA y alto contraste.

## Reglas de Ubicación de Componentes

| Location | Purpose | Examples |
| --- | --- | --- |
| @core/ui/ | Shared, generic, reusable across all modules | Button, Input, Dialog, Toast |
| @core/ui/ (extended) | Generic but complex; module-agnostic | GenericSelect, DataTable, FormDialog |
| @modules/{name}/components/ | Domain-specific, only this module uses | AdminCard, TenantBadge, RolePicker |
| src/app/{route}/ | Route-specific tiny client fragments only | DarkModeToggle (extracted for SSR) |

> [!WARNING]
> Evitar estrictamente situar componentes compartidos o lógica en el subdirectorio de enrutamiento Vite + TanStack Router (app).

---

## See Also

- [Sistema CRUD](../../technical-docs/25-frontend)
- [Localización (i18n)](../../technical-docs/25-frontend)
- [Arquitectura del Frontend](../../technical-docs/02-architecture)

