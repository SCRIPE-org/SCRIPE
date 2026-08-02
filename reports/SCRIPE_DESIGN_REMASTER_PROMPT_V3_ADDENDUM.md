# SCRIPE — Design Remaster Prompt V3 Addendum

> **Paste this into the SAME Claude Design project, after V2.** It does not
> replace V1 or V2 — it closes four gaps in them that were found by review:
> the workspace-switch loading moment was never specified, there was no
> explicit floor-and-ceiling bar against the real app, coverage could be
> declared "done" after a handful of composed pages instead of every
> component, and the branding instruction was too soft to force one
> consistent mark. Four new real files were just added to
> `reference/real-code/` to make all four enforceable, not just requested.

═══════════════════════════════════════════════════════════════════════════════

## 1. The workspace switch is a MODELED TRANSITION, not a click

Four new files landed in `reference/real-code/`. Open them before designing
any workspace-switch interaction:

| File | What it proves |
|---|---|
| `real-nexus-workspace-loader.tsx` | The real full-screen loader shown today the instant a user clicks a different workspace. |
| `real-use-workspace-transition.ts` | The exact real timing model driving it. |
| `real-edge-workspace-loader-REBUILT.tsx` / `real-use-shell-transition-REBUILT.ts` | The in-progress rebuilt equivalent — same model, EDGE tokens. |

**The real behaviour, precisely, so there is no ambiguity:**

1. The instant a workspace is clicked (a rail pin, a launcher card, the
   back-to-admin button), a branded loader appears **immediately** — it does
   not wait for anything.
2. The loader carries the **target** workspace's name, abbreviation and
   accent — the workspace being switched *to*, not the one being left.
3. Behind it, a JIT (just-in-time) fetch loads that workspace's menu, and the
   router navigates to its first page.
4. The loader stays up until **all three** are true: the fetch has resolved,
   the active workspace key matches the target, and the current route has
   actually settled on the target route — not merely started navigating.
5. A **minimum visible time (250ms)** is enforced even on a cache hit, so a
   fast switch doesn't flash the loader for one frame and read as broken.
6. An **8-second safety timeout** force-dismisses it no matter what, so a
   slow network never leaves a user staring at a stuck loader forever.

**Design this exact moment as a first-class state**, not a generic spinner
glued on top of the old screen. It needs:

- An enter transition and an exit transition, not just a boolean show/hide.
- A clear sense of *going somewhere specific* — the workspace name and its
  accent should be visible during the wait, not just an anonymous progress
  ring, so the user has confirmation the click registered and is headed to
  the right place.
- A path for the case where nothing appears to move for a couple of seconds
  (the network is just slow) that still respects `prefers-reduced-motion` —
  motion communicating "still working" without motion sickness.
- The identical transition must be shared by every entry point that changes
  workspace — a rail pin, an app-launcher card, the back-to-admin button, a
  breadcrumb workspace-switcher. **One transition, four triggers**, not a
  bespoke loading treatment per trigger.

Show me this state explicitly, in both themes, in both directions (entering
and settling), as its own named artifact — not folded silently into a shell
screenshot where it's easy to skip.

---

## 2. The bar, restated with a floor and a ceiling — not just "better"

For **every** component or screen that has a real, current equivalent in this
codebase (which is nearly everything named in V1 §6 and §7): there are two
separate bars, and you must clear both, explicitly.

- **The floor is Nexus. Not "similar to." Equal to, at minimum.** Every
  capability the current app has — the workspace loader's timing model above,
  the launcher's licensing awareness, the rail's permission-aware navigation,
  the breadcrumb's clickable workspace-switcher — must survive with **zero
  regression**. If your remaster is gorgeous but a user can no longer do
  something they can do today, that is not a redesign, it is a downgrade, and
  it fails regardless of how it looks.
- **The ceiling is where the actual work is.** Once the floor is cleared,
  show me specifically what makes this **better** than Nexus for the person
  using it eight hours a day — faster to scan, fewer clicks to the thing they
  need, clearer state at a glance, less visual noise. Name the improvement per
  component. "It looks more premium" is not an improvement claim; "the active
  workspace's accent is now visible from the pin AND the loader AND the
  breadcrumb, so a user never loses track of where they are mid-switch" is.

For components with **no** current equivalent (e.g., a settings IA that
doesn't exist yet in a good form), the floor is instead: **does it solve the
actual problem** stated in V1 §6.3 (an admin drowning in 430 ungrouped
choices), not just look different from the current mess.

---

## 3. Coverage is a manifest, not four pages

The first pass delivered four composed screens (a settings page, a shell
dashboard, a sign-in screen, a new-workspace screen). V1 asked for **every
component in the library and every page and sub-page** — named explicitly,
by the dozens, in V1 §6.5 through §6.8 (tables, stat cards, empty states, all
13 chart types, every form control, every overlay, all three toast systems
reconciled to one).

**Four pages is not that.** Going forward:

- Maintain and show me an explicit **coverage manifest**: every item named in
  V1 §6, marked designed / in progress / not yet started. I would rather see
  an honest list with gaps on it than four polished screens presented as if
  they represent the whole system.
- A composed page (a real dashboard, a real settings screen) is a **proof
  that the system holds together** — keep making those, they're valuable. But
  they cannot substitute for the atomic component pass: Button in every
  variant and state, Input with every validation state, DataTable with sort/
  filter/empty/overflow, all 13 charts, all three toast systems resolved to
  one. Each of those needs its own artifact, the same way the existing
  `components/` folder in this project already does it for the current (V1)
  token port — just with the remastered look.
- If something is deliberately deferred to a later wave, say so by name, the
  same way you'd flag a scope cut in an engineering handoff. Silent gaps read
  as "finished" when they are not — that is exactly the failure mode from
  the first attempt at the shell.

---

## 4. Branding: one mark, used the same way everywhere, argued rigorously

**The one authoritative logo is `reference/real-code/app-logo.png`.** It is
the file the real app actually serves today — the favicon, the Open Graph
image, the fallback tenant logo. Nothing else in this project's `assets/` or
`uploads/` folders (the various generated "S" emblem, neon-ribbon, and
abstract-mark concept images already sitting there) is authoritative. If any
of them diverge from `app-logo.png`, they are leftover exploration from an
earlier pass, not alternatives to choose from — reconcile to `app-logo.png` or
tell me explicitly you are proposing a deliberate mark change and argue for it
on its own, separately, as the significant decision it would be.

A logo file alone is not a brand system. Deliver, as its own explicit
artifact:

- **Construction** — clear space around the mark (as a multiple of a unit
  derived from the mark itself), minimum size before it degrades, and what
  happens to it against the darkest and lightest surfaces the token system
  produces (not just against pure black/white).
- **Lockup** — the mark plus wordmark, both a horizontal and a stacked
  arrangement, with the exact ratio and spacing between them stated as a
  number, not "looks about right."
- **Colour variants** — full-colour, on-dark monochrome, on-light monochrome,
  and on-accent (since the workspace accent can be any of 24 hues — the mark
  must remain legible sitting on top of it, or it must never sit directly on
  an accent fill, and you should say which).
- **Incorrect usage** — at minimum: don't stretch it, don't recolour it
  outside the defined variants, don't place it on a low-contrast background,
  don't add effects (glow, drop shadow, gradient overlay) not defined here.
- **Where the mark appears vs. where it does not** — the current codebase
  deliberately keeps the in-app `Logo` component tenant-white-label (a tenant's
  own logo replaces SCRIPE's inside their workspace); the SCRIPE mark itself is
  reserved for the platform-owned surfaces — auth, marketing, the browser
  chrome. State this distinction explicitly so the remaster doesn't
  accidentally hardcode the SCRIPE mark somewhere a tenant's brand is supposed
  to live, or vice versa.

This is the difference between "here is a logo" and an actual brand system —
give me the latter.
