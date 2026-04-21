# CSS Design System Explanation (Current Build)

This document explains all styling used in the project after the claymorphism redesign and theme-switch updates.

## 1) Files that contain CSS

- Shared global stylesheet: `www/css/style.css`
- Page-level style blocks:
  - `www/index.html`
  - `www/admin.html`
  - `www/results.html`
  - `www/voter.html`

Why both are used:

- `style.css` = reusable global tokens/components.
- Inline page `<style>` = layout and page-specific visuals.

## 2) Global tokens in `style.css`

Main variables (in `:root`):

- `--accent`, `--accent-strong`, `--accent-glow`
- `--glass-bg`, `--glass-border`
- `--text-primary`, `--text-secondary`
- `--clay-highlight`, `--clay-shadow`

Teaching point:

Using CSS variables means we can recolor the entire app by changing only token values, not every selector.

## 3) Theme switch model used in this project

- Base state (no class) = light clay UI.
- `body.light-theme` class = dark mode palette.

Important note:

The class name is legacy from earlier versions; functionally it now represents dark mode visuals.

## 4) Shared components in `style.css`

- `.glass-panel`
  - Rounded surfaces + multi-layer shadows.
  - Gives raised "soft card" effect.
- `.glass-btn`
  - Clay buttons with hover lift.
- `.glass-btn.primary`
  - Accent/orange gradient CTA style.
- `.glass-input`
  - Inset look for fields.
- `header`, `.logo`, `.nav-links`
  - Common top bars across pages.
- `.toast`
  - Floating status alerts.
- `.theme-toggle-btn`
  - Bottom-left mode switch control.

## 5) Dark mode quality adjustments (latest changes)

`body.light-theme` now includes dedicated overrides for:

- button backgrounds and borders
- header background
- nav active/hover states
- input borders and contrast

This fixed the issue where dark mode looked flatter than light mode.

## 6) Page-specific styling highlights

### `index.html`

- Hero typography and badge.
- Clay cards for Voter/Analytics/Admin CTA blocks.
- Team cards with matching shadows.
- Dark-mode overrides for panel/icon/background to avoid mixed light assets in dark mode.

### `admin.html`

- Two-column control layout (sidebar + content).
- Election cards and modal panels.
- Sidebar/entry/modal dark-mode overrides added.

### `results.html`

- Stats grid + results panel + animated sync badge.
- Print media rules hide UI controls and optimize output.

### `voter.html`

- 3D canvas shell and HUD overlays.
- Bottom voting control strip.
- Theme-aware canvas and controls for both modes.
- Ballot button visuals adjust by theme and selection state.

## 7) Responsive design status

Media queries now exist in:

- `www/css/style.css`: shared header behavior on small screens.
- `www/index.html`: mobile card stacking.
- `www/admin.html`: responsive sidebar collapse and card/modal scaling.
- `www/results.html`: mobile header controls/select width fixes.
- `www/voter.html`: HUD hide on small screens + full-width ballot controls.

## 8) Beginner teaching script (CSS lesson flow)

1. Start with variables (`:root`) and show how tokens work.
2. Explain one component (`.glass-panel`) deeply.
3. Show how dark mode only overrides variables and key selectors.
4. Show responsive rules and why each breakpoint exists.
5. Show how inline page styles extend global components without duplication.

## 9) Common student confusion answers

- Why not only one CSS file?
  - Global file keeps reusable design system; per-page blocks keep layout logic local.
- Why is class called `light-theme` if it is dark mode visuals?
  - Backward compatibility with existing JS toggle logic.
- Why many shadows?
  - Claymorphism needs highlight + cast shadow + inset layers together.

This explanation is synced with the current code state and can be used directly for classroom teaching.
