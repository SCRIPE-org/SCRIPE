# motion.md — Motion & Animation System

**To the agent:** Motion makes the auth flow feel alive without getting in the way.
This is the animation spec — principles, tokens, and a per-interaction catalog.
Everything here has a **`prefers-reduced-motion` off-switch** and degrades to the
visible end-state (so print/PDF/reduced-motion never show a pre-animation blank).

---

## 1. Principles

1. **Purposeful, not decorative.** Motion communicates state, hierarchy, and
   continuity — never movement for its own sake.
2. **Fast & subtle.** Most transitions are 150–500ms. If it's noticeable as "an
   animation," it's probably too slow.
3. **Enter from the end-state.** Base CSS = the final look; animate *from* hidden.
   Reduced-motion and no-JS show content, never `opacity:0`.
4. **One focal motion at a time.** Don't animate everything on a screen at once;
   use a short stagger to create a reading order.
5. **Respect the user.** `prefers-reduced-motion: reduce` disables ambient loops,
   screen transitions, shakes, and pops — leaving instant, legible states.

## 2. Tokens (durations & easing)

| Token | Value | Use |
| --- | --- | --- |
| `dur-fast` | 150ms | hover, focus ring, color |
| `dur-base` | 250–350ms | theme/lang switch, small state changes |
| `dur-screen` | 420ms | screen-to-screen transition |
| `dur-rise` | 500ms | card / list entrance |
| `ease-out` | `cubic-bezier(.22,.61,.36,1)` | entrances |
| `ease-spring` | `cubic-bezier(.22,1.2,.36,1)` | pops (check, OTP digit) |
| `ease-shake` | `cubic-bezier(.36,.07,.19,.97)` | error shake |

## 3. Interaction catalog (implemented in the prototype)

| Interaction | Animation | Notes |
| --- | --- | --- |
| **Screen change** (login→2FA→workspace→done) | `sxScreenIn` — fade + 10px rise + slight scale, keyed on screen id | the single biggest "alive" upgrade |
| **Card / list entrance** | `sxRise` | workspace cards & onboarding checklist use `.sx-stagger` (40–60ms steps) |
| **Invalid submit** | `sxShake` on the error banner (keyed so it replays each error) | pair with destructive color |
| **Success** | `sxPop` on the badge + `sxCheck` stroke-draw on the ✓ | "you're signed in" / welcome |
| **OTP digit entry** | `sxPop` per filled box + border-color shift | code feels responsive |
| **Primary button loading** | spinning ring (`sx-spin1`) replaces the arrow | disabled + no double-submit |
| **Button press** | `scale(0.985)` on pointer-down | tactile |
| **Field focus** | 150ms ring + border color | brand violet ring |
| **Ambient background** | slow aurora `sxDrift` (18–22s), float, scan | decorative; first to disable on reduced-motion |
| **Plan card hover** | border + subtle lift | signup plan picker |
| **Stepper progress** | active step fills with brand gradient | signup wizard |

## 4. What NOT to animate

- No infinite/looping motion on **content** (only ambient background may loop).
- No layout-shifting animations that move the field a user is typing in.
- No long (>600ms) blocking transitions before the user can act.
- No motion on error *text* that delays the user reading it.

## 5. Reduced-motion contract

```css
@media (prefers-reduced-motion: reduce) {
  /* entrances, shakes, pops, spinners, ambient loops → none */
  .sx-screen, .sx-rise, .sx-shake, .sx-pop, .sx-stagger > *,
  .sx-spin-slow, .sx-spin1 { animation: none !important; }
  /* ambient orbs */ [style*="sxDrift"], [style*="sxFloat"] { animation: none !important; }
}
```

- Replace motion with instant state where feedback is essential (e.g. the success
  check is shown statically; the error banner still appears, just without shake).
- Test the whole flow with reduced-motion on — it must be fully usable and never
  leave content stuck hidden.

## 6. Performance

- Animate only `transform` and `opacity` (GPU-friendly); avoid animating layout
  properties (width/height/top/left) or `box-shadow` in loops.
- Keep ambient blur/animation counts low on mobile / low-power devices.
- Entrance animations use `both` fill so they hold the end-state.
