# HTML Pages Detailed Explanation

This file explains every project page in beginner-friendly detail.
It is updated for the current clay theme, theme toggles, and mobile behavior.

## 1) Common structure used by all pages

Each HTML file follows this baseline:

1. `<!DOCTYPE html>` and `<html lang="en">`
2. `<meta charset="UTF-8">`
3. `<meta name="viewport" content="width=device-width, initial-scale=1.0">`
4. Shared stylesheet link: `/css/style.css`
5. Page-specific `<style>` block
6. Theme background container: `<div class="animated-bg" id="bg"></div>`
7. Page body content
8. Theme toggle button (`id="theme-btn"`)
9. Script section with:
   - `toggleTheme()`
   - `initTheme()`

## 2) `www/index.html` (Landing)

Purpose:

- Brand presentation and route entry to all app modules.

Major sections:

- Hero badge + title + description.
- CTA card grid:
  - Voter Interface
  - Live Analytics
  - Control Center
- Team section with architect cards.

Theme behavior:

- Light mode is default visual.
- `body.light-theme` applies dark clay overrides for cards/icons/background.

Mobile behavior:

- At `max-width: 768px`, cards collapse to 1 column and spacing compresses.

## 3) `www/admin.html` (Control Center)

Purpose:

- Admin operations for election lifecycle.

Layout:

- `#admin-layout` grid with sidebar + content.
- Sidebar links switch views (`elections` and `audit`).

Interactive features:

- Election list rendering from API data.
- Create/configure modals.
- Candidate add/remove operations.
- Status toggles, delete workflow.

Theme behavior:

- Dark-specific overrides for sidebar, active link state, modal overlay, and candidate-entry blocks.

Responsive behavior (new):

- At `max-width: 1024px`: sidebar becomes top section.
- At `max-width: 768px`: headers stack, cards go 1 column, modal padding reduces.

## 4) `www/results.html` (Analytics)

Purpose:

- Live election metrics and ranking display.

Main UI elements:

- Sync badge.
- Stat cards (total votes, leader, status).
- Candidate result rows with percentage bars.
- Print + export actions.

Data flow:

- Page loads elections into dropdown.
- Selecting election triggers polling (`ResultsAPI.poll`).
- `renderResults()` updates cards and bars.

Responsive behavior:

- At `max-width: 900px`:
  - Stat grid becomes single-column.
  - Header controls wrap.
  - Election dropdown becomes full width.

Print behavior:

- Dedicated `@media print` hides interactive/non-essential elements and uses plain printable styling.

## 5) `www/voter.html` (3D Voting Booth)

Purpose:

- Actual vote-casting experience with Three.js scene.

Main blocks:

- Header + election selector.
- HUD instruction panels.
- Voter identity card.
- 3D canvas (`#voter-canvas`).
- Bottom vote controls (ID field, selected candidate, transmit button).

Script behavior:

- Loads active elections.
- Updates identity and selected candidate UI.
- Enables/disables vote button based on validation.
- Calls `API.castVote(...)` on submit.

Theme behavior:

- Theme toggle updates both CSS classes and 3D scene profile.
- `window.voterScene.applyTheme(...)` runs on init and toggle.
- Ballot button glow/border adapts by mode for readability.

Responsive behavior:

- At `max-width: 980px`:
  - HUD and identity panel hidden.
  - Controls wrap to full width.
  - Vote button and selector become full width.

## 6) Theme switch functions (shared pattern)

All pages use this pattern:

- `toggleTheme()`
  - add/remove `body.light-theme`
  - store selected mode in `localStorage`
  - swap icon between moon/sun
- `initTheme()`
  - read `localStorage`
  - apply saved class before user interaction

Teaching tip:

This is a clean beginner example of persistent UI preference state.

## 7) How to teach friends with this HTML set

Recommended sequence:

1. Start from `index.html` so they understand routing and UI entry points.
2. Move to `admin.html` for dynamic rendering + modal UX.
3. Move to `results.html` for data visualization concepts.
4. End with `voter.html` to show 2D+3D UI integration.

This order goes from easiest to most advanced.
