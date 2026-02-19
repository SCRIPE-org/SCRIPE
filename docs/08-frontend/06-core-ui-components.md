# Core UI Components

> **Source**: `src/core/ui/` (Shadcn/ui based), `cn()` utility, Radix primitives, CSS custom properties
> **Depth**: Component inventory, theming system, dark mode, RTL support, installation pattern.

---

## Component Inventory

Core UI components are built on **Shadcn/ui** (which wraps **Radix UI** primitives):

### Layout Components

| Component | File | Purpose |
|-----------|------|---------|
| `Card` | `card.tsx` | Content container with header, content, footer slots |
| `Sheet` | `sheet.tsx` | Slide-over panel (mobile sidebar, detail view) |
| `Dialog` | `dialog.tsx` | Modal dialog with overlay |
| `Tabs` | `tabs.tsx` | Tab-based content switching |
| `Accordion` | `accordion.tsx` | Collapsible content sections |
| `Separator` | `separator.tsx` | Visual divider |
| `ScrollArea` | `scroll-area.tsx` | Custom scrollbar container |

### Data Display

| Component | File | Purpose |
|-----------|------|---------|
| `Table` | `table.tsx` | Base HTML table with styled rows/cells |
| `Badge` | `badge.tsx` | Status indicators (active, blocked, pending) |
| `Avatar` | `avatar.tsx` | User profile image with fallback initials |
| `Skeleton` | `skeleton.tsx` | Loading placeholder animation |
| `Progress` | `progress.tsx` | Progress bar |
| `Tooltip` | `tooltip.tsx` | Hover information |

### Form Components

| Component | File | Purpose |
|-----------|------|---------|
| `Button` | `button.tsx` | Primary, secondary, destructive, ghost, outline variants |
| `Input` | `input.tsx` | Text input with label and error state |
| `Select` | `select.tsx` | Dropdown selection |
| `Checkbox` | `checkbox.tsx` | Boolean toggle |
| `Switch` | `switch.tsx` | Toggle switch |
| `Textarea` | `textarea.tsx` | Multi-line text input |
| `Label` | `label.tsx` | Form field label |
| `Form` | `form.tsx` | React Hook Form integration wrapper |

### Feedback

| Component | File | Purpose |
|-----------|------|---------|
| `Toast` | `toast.tsx` | Notification toast (success, error, warning, info) |
| `Alert` | `alert.tsx` | Inline alert messages |
| `AlertDialog` | `alert-dialog.tsx` | Confirmation dialog (delete, destructive actions) |
| `Sonner` | `sonner.tsx` | Toast notification library wrapper |

---

## `cn()` Utility

```typescript
// src/core/ui/utils.ts
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

> `cn()` combines `clsx` (conditional classes) with `twMerge` (deduplicates conflicting Tailwind classes). This is the **only** way class names are composed in the project.

---

## Theming System

```css
/* CSS custom properties for themes */
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --card: 0 0% 100%;
  --primary: 222.2 47.4% 11.2%;
  --destructive: 0 84.2% 60.2%;
  --ring: 222.2 84% 4.9%;
  --radius: 0.5rem;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  --card: 222.2 84% 4.9%;
  --primary: 210 40% 98%;
}
```

All components use `hsl(var(--primary))` etc., making theme changes automatic via CSS variable overrides.

---

## Component Pattern

Every component follows the same structure:

```typescript
// 1. Import Radix primitive
import * as SelectPrimitive from "@radix-ui/react-select";

// 2. Forward ref wrapper with cn()
const Select = React.forwardRef<...>(({ className, ...props }, ref) => (
  <SelectPrimitive.Root>
    <SelectPrimitive.Trigger
      ref={ref}
      className={cn(
        "flex h-10 w-full items-center justify-between rounded-md border",
        "border-input bg-background px-3 py-2 text-sm",
        className  // Allow override
      )}
      {...props}
    />
  </SelectPrimitive.Root>
));

// 3. Export with displayName
Select.displayName = SelectPrimitive.Trigger.displayName;
export { Select };
```

## RTL Support

Components automatically respect `dir="rtl"`:
- Flex layouts reverse via `flex-row-reverse`
- Margins/paddings swap via `ms-*` / `me-*` (margin-start/end)
- Text alignment adjusts via `text-start` / `text-end`
- Sheet slides from correct side
