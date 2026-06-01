---
trigger: always_on
---

# SCRIPE Frontend UI Component Rules

> Always use the shared design system. Never use native HTML form elements directly.

---

## Mandatory: Use `@core/ui/*` Components

ALL feature components MUST use the shared UI library at `@core/ui/*`.

### Component Mapping

| Instead of | Use |
|---|---|
| `<input type="text">` | `<Input>` from `@core/ui/input` |
| `<input type="password">` | `<PasswordInput>` from `@core/ui/password-input` |
| `<button>` | `<Button>` from `@core/ui/button` |
| `<select>` | `<Select>` from `@core/ui/select` |
| `<textarea>` | `<Textarea>` from `@core/ui/textarea` |
| `<input type="checkbox">` | `<Checkbox>` from `@core/ui/checkbox` |
| `<label>` | `<Label>` from `@core/ui/label` |
| `<dialog>` | `<Dialog>` from `@core/ui/dialog` |

### Available Components (75+)

All at `@core/ui/{name}`: Input, Button, Select, Textarea, Card, Dialog,
Badge, Checkbox, Label, Tabs, Tooltip, Popover, Avatar, Breadcrumb, etc.

### Configuration

- `components.json` aliases: `ui → @/core/ui`
- Framework: shadcn/ui (default style, Tailwind CSS variables)

### Exception: Customizer Studio Sidebar Panels

The Customizer Studio sidebar uses compact, custom-styled controls.
If using `@core/ui` components preserves the design, use them.
If they conflict with the compact layout, native elements are acceptable
with an `// UI-EXCEPTION: compact studio layout` comment explaining why.
