# SCRIPE — Design Remaster Prompt V2 (corrected)

> **Paste this into the SAME Claude Design project (`SCRIPE-Design-System`).**
> It supersedes the V1 prompt (`SCRIPE_UNIFIED_DESIGN_REMASTER_PROMPT.md`). The
> V1 run produced a result that was rejected outright: it invented a new logo,
> a new shell layout unrelated to Nexus, and fictional signup content. This
> version exists to make that impossible by attaching **real files** instead
> of describing them in prose.

═══════════════════════════════════════════════════════════════════════════════

## 0. Before anything else: open these 10 files

They were just added to this project at `reference/real-code/`. **They are not
inspiration. They are ground truth.** Open every one before writing a single
line of the remaster.

| File | What it is | What you owe it |
|---|---|---|
| `app-logo.png` | **The real, only, production logo.** Used today in the favicon, Open Graph image, and every fallback branding slot. | **Use this exact file.** Do not draw a new mark, a new monogram, a new gradient ribbon, a new "S" glyph. If you show a logo anywhere in this remaster and it is not derived from this file, that is the #1 reason the previous attempt was rejected, verbatim. |
| `aurora-brand-tokens.ts` | The real `BRAND_TOKENS` / `DARK_THEME` / `LIGHT_THEME` source — the actual hex values, not paraphrased. | Every colour in your Aurora-side output must trace to a value in this file or be an explicit, argued departure from it — never an unrelated palette. |
| `real-LoginView.tsx` | **The real, live, shipping login page component.** 203 lines. This is what actually renders at `/login` right now. | This is what you are **enhancing**, not what you are replacing with an invented "Welcome back / Downtown Arena" mockup. Real fields, real copy, real flow — improve the craft, keep the substance. |
| `real-SignupWizard.tsx` | **The real, live, shipping signup wizard.** 293 lines, orchestrating real steps with real copy and real logic (including live geo-IP currency locking — do not touch that logic, only its skin). | Same rule. This is the actual signup a real customer goes through today. Redesign its look. Do not invent a different flow, different plans, or different copy. |
| `real-nexus-primary-rail.tsx` | **The real, live, current-default shell rail.** 566 lines. This is Nexus — the shell every SCRIPE customer uses today. | This is the **structure you are enhancing**, not a "reference for inspiration." 64px icon rail, pinned workspace icons, back-to-admin button, identity cluster at the foot. Keep this skeleton. Re-skin it. Do not replace it with a labelled text sidebar with "Operate / Money / People" groups — that is a different product's IA, not this one's. |
| `real-nexus-app-launcher.tsx` | **The real app launcher.** 809 lines. A workspace-switcher grid with licensing awareness — locked workspaces show a lock badge and an upgrade path, not a dead end. | This exact capability — workspace cards, lock badges, upgrade dialog — must appear in your remaster. It was entirely absent from the last attempt. |
| `real-nexus-topbar.tsx` | The real topbar: breadcrumbs, search, tenant context. | Same rule — enhance, do not replace with a different composition. |
| `real-scripe-rail-REBUILT.tsx` | **The CURRENT state of the in-progress code rebuild** of the same rail, already restyled onto the EDGE token system and already fixing the parity gaps against Nexus (real navigation, real workspace-switch loader, locked-pin rendering, RTL-correct tooltips). This is a WORKING REFERENCE for how much visual latitude is actually available — new tokens, new radii, new motion — while keeping the exact same structure and behaviour as `real-nexus-primary-rail.tsx`. | This is your calibration file. If your remaster's rail structurally resembles this file's DOM shape (rail → scroll region → pin zone → identity cluster) with a bolder skin, you are on the right track. If it does not, you have drifted into inventing a new product. |
| `real-scripe-launcher-REBUILT.tsx` | The current rebuilt launcher — real Dialog primitive, real focus trap, real locked-card + upgrade-dialog logic, already live in the codebase. | Same calibration role as above, for the launcher. |
| `real-scripe-topbar-REBUILT.tsx` | The current rebuilt topbar. | Same calibration role. |

**If you cannot open or read one of these files, say so explicitly and stop.**
Do not proceed by inference. The previous attempt's failure mode was
proceeding confidently from a text description; the fix is refusing to do that
again.

---

## 1. What actually went wrong last time — read this so you don't repeat it

The V1 prompt described the shell in prose ("a 64px icon rail with a workspace
hue token") and invited you to "challenge the geometry" and "take one real
aesthetic risk." Without a real file to anchor against, that produced:

1. **A different shell entirely** — a labelled vertical sidebar with text nav
   groups ("Operate", "Money", "People"), structurally unrelated to Nexus's
   icon-rail-plus-panel composition that every current SCRIPE user already has
   muscle memory for.
2. **An invented logo** — a generic gradient squircle "S" mark, when the real,
   correct, only logo file (`app-logo.png`) was sitting in this project's
   `assets/` and `uploads/` folders the whole time, unused.
3. **Invented business content** — a fictional workspace ("Downtown Arena"), a
   fictional user ("omar@downtownarena.sa"), and generic SaaS marketing copy
   ("Run the whole operation") that does not match the real signup wizard's
   actual copy or flow.
4. **No app launcher, no visible identity cluster** in the shell mockup at
   all — the single most load-bearing capability (licensing-aware workspace
   switching) was simply absent.

**This time, the fix is architectural, not just an instruction to "be more
careful":** every one of those four failure points now has a real file sitting
in `reference/real-code/` that makes the correct answer unambiguous rather than
a matter of interpretation.

---

## 2. The mandate is unchanged — restated briefly

You are still the design lead for **SCRIPE Sports Operations OS**, still
unifying Aurora Refined (signup/auth) and EDGE (the authenticated app) into
**one** design language, still revamping colour **within** the fixed
workspace-owns-the-accent pipeline. All of §§1–10 of the V1 prompt
(`SCRIPE_UNIFIED_DESIGN_REMASTER_PROMPT.md`) still apply — the constraints in
its §3 (never invent a colour, never string-concat alpha, logical properties
only, the z-index ladder, contrast measured not asserted, nexus frozen) are
unchanged and still binding.

**What changes in V2 is enforcement, not scope:**

- Where V1 said "the workspace shell," you now have the actual rail, panel,
  topbar and launcher source to hold your output against, line for line.
- Where V1 said "signup and login," you now have the actual wizard and login
  view — real copy, real steps, real fields — not a blank page to invent
  content for.
- Where V1 said "the brand identity stays," you now have the one real file
  that identity comes from.

---

## 3. The one new hard rule this version adds

**Before showing me any shell screen, state which real file you calibrated
its structure against, and name any structural deviation explicitly, with a
reason.** "I kept Nexus's icon rail + pinned workspace zone + identity cluster
at the foot, and changed X because Y" is the bar. Silent structural invention
— a new sidebar, a new information architecture, a new logo, new business
content — is not a creative risk in this remaster. It is the specific defect
that got the last version rejected.

You may still argue for a structural change. Argue it explicitly, against the
real file, with a stated reason I can evaluate — not by omission.

---

## 4. Everything else

Proceed exactly as V1 specified: the colour re-derivation and its contrast
proof (V1 §4), typography (V1 §5), the full component territory (V1 §§6–7),
delivery format (V1 §8), the bar (V1 §9), and the invitation to disagree with
argument rather than silent compliance (V1 §10). Nothing there is weakened by
this correction — it is only now anchored to files that cannot be
misread.
