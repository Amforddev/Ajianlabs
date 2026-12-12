# Ajian Labs Design System (Extracted from Existing UI)

**Status:** Extracted from `/src/index.css` and existing Cercli-derived components without altering visual appearance.

## 1. Tokens

### Colors
- `--ink-900`: `#081611` — Primary text, dark marketing surfaces, primary headers
- `--ink-800`: `#0E261E` — Dark section cards (`#0D1D17` / `#0E261E`), hover on dark surfaces
- `--ink-600`: `#4B5753` — Muted labels, secondary copy, meta captions
- `--ink-400`: `#838A88` — Placeholders, disabled text, inactive icons
- `--ink-200`: `#E4E7E5` — 1px borders on cards, inputs, tables, sidebar
- `--ink-100`: `#EFF1F0` — Dividers, subtle chip backgrounds, search fill, kanban columns
- `--canvas`: `#F7F8F7` — Signed-in app main content background
- `--surface`: `#FFFFFF` — Cards, sidebar, top bar, modals, drawers
- `--cream`: `#FFFFFA` — Public marketing site light canvas
- `--brand-600`: `#1E4D3B` — Signed-in primary action buttons, active tabs, progress bar fill
- `--brand-700`: `#163B2D` — Hover/pressed state for primary buttons
- `--brand-100`: `#E6F0EA` — Selected tint, success/hired column tint
- `--accent-400`: `#F5F378` — Public marketing primary CTA fill, alert tile accent
- `--accent-100`: `#FEFDC8` — Soft highlight chips on public marketing site

### Typography
- Font family: `"Switzer", ui-sans-serif, system-ui, -apple-system, sans-serif` (weights 400, 500, 600)
- Tabular numerals: `font-variant-numeric: tabular-nums` on all numeric metrics, money, and dates
- Monospace outlier: `JetBrains Mono` / `ui-monospace` strictly for `⌘K` hints and certificate/people IDs

### Radii & Borders
- `--radius-sm`: `6px` (badges, count chips)
- `--radius-md`: `8px` (app buttons, inputs, segmented controls, kanban cards)
- `--radius-lg`: `12px` (cards, tables, alert strips, kanban columns)
- `--radius-xl`: `16px` (modals, browser frames)
- `--radius-pill`: `999px` (marketing CTA buttons, pills, filter chips)
- Card borders: `1px solid var(--ink-200)` with zero drop shadows on cards; `--shadow-float` reserved exclusively for overlays (modals, drawers, dropdowns, toasts).

## 2. Shared Components
- `Button` (`primary`, `secondary`, `ghost`, `danger`, `link`, `marketing`, `marketing-dark`)
- `Card`, `StatCard`, `AlertStrip`, `NextActionCard`
- `StatusPill`, `CountBadge`
- `ProgressBar`, `ProgressRing`, `LevelStepper`, `GateChecklist`
- `Segmented`, `Tabs`, `FilterChip`, `OptionTile`
- `DataTable`, `Kanban`
- `Modal`, `ConfirmModal`, `Drawer`, `Toast`, `CommandPalette`
- `EmptyState`, `ErrorState`, `SkeletonBlock`, `SuccessScreen`
- `CalendarPicker`, `MoneyDisplay`, `TutorDrawer`, `AppShell`

## 3. Screen Usage
- **Public Marketing (`PUB-*`)**: Uses `--cream`, `--ink-900`, `--accent-400` pill buttons, 120px section rhythm.
- **App Shell (`LRN-*`, `HR-*`, `MEN-*`, `EMP-*`, `ADM-*`)**: Uses 248px `--surface` sidebar, 56px `--surface` top bar with breadcrumbs + `⌘K` search + bell + messages, `--canvas` body, flat 1px-bordered `--surface` cards.
