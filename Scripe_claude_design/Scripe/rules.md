# rules.md — Integration Rules for the Scripe Redesign

**Read this before applying `design.md` or merging the redesigned login page.**

The Scripe app is **not** a static UI. Branding and the login layout are driven
at runtime by two systems that you **must not break**:

- **Scripe Customizer Studio** — where tenants/admins customize the look (colors,
  logo, login layout, copy, etc.).
- **Branding Resolver** — the layer that reads a tenant's saved customization and
  resolves the final theme/branding the app renders with.

The new design and palette must flow **through** these systems, never around
them.

---

## 1. Golden rule

> The redesign changes the **defaults and the design system**, not the
> **mechanism**. The Customizer Studio and Branding Resolver keep working
> exactly as before — they just now produce/resolve the new Scripe look.

If a change would make the Customizer Studio or Branding Resolver stop working,
**stop and reconsider** — that change is wrong.

---

## 2. Branding Resolver — rules

1. **Resolver stays the source of truth at runtime.** The new Scripe palette in
   `design.md` is the **default / fallback** theme. The resolver must still be
   able to override it with a tenant's saved branding.
2. **Resolution order is preserved:** `tenant customization → Scripe defaults`.
   Never hardcode the new colors in a way that bypasses tenant overrides.
3. **Token names must not change.** Map the new values onto the **existing token
   keys** the resolver already emits, so downstream consumers keep working. If
   you add tokens, make them additive — don't rename or remove existing ones.
4. **Both themes resolve.** Dark (default) and light must both come out of the
   resolver correctly after the swap.

---

## 3. Customizer Studio — rules

1. **Every control still works.** Color pickers, logo upload, layout options, and
   live preview must all keep functioning against the new system.
2. **The Studio's live preview must show the new login design** — when you bring
   in the redesigned login, the preview that the Studio renders has to be the
   redesigned one, fed by the same customization state.
3. **Defaults shown in the Studio = the new Scripe palette** (§1–§2 of
   `design.md`). A fresh/unconfigured tenant sees the new brand look.
4. **Customization schema is backward-compatible.** Tenants who already saved
   customizations must not break — old saved values must still resolve. If the
   schema must change, provide a migration/default for missing fields.

---

## 4. Redesigned login page — rules

1. The redesigned login is a **theme/layout consumer**, not a hardcoded screen.
   It must pull colors, logo, and copy from the **resolved branding**, not from
   literal values baked into the markup.
2. Replace any literal hex / inline colors in the login with the resolved tokens
   before merging.
3. Keep the existing **i18n / RTL** behavior (EN + AR, `dir` switching) intact.
4. Keep the **theme + language toggles** wired to the same provider/state.
5. The login must render correctly in **three places** with the same code path:
   the standalone login route, the Customizer Studio preview, and any tenant with
   custom branding applied.

---

## 5. Before you call it done — checklist

- [ ] Settings/Theme Provider uses the new Scripe tokens (old palette deleted).
- [ ] Branding Resolver still overrides defaults with tenant customization.
- [ ] No token keys renamed/removed; changes are additive.
- [ ] Customizer Studio: all controls + live preview work.
- [ ] Studio preview shows the **redesigned** login.
- [ ] Existing tenant customizations still resolve (no broken saves).
- [ ] Login reads from resolved branding — no hardcoded colors.
- [ ] Dark + light + EN/AR all verified.
