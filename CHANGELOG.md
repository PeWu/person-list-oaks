# Changelog

All notable changes to this project will be documented in this file.

## [0.2.8] - 2026-12-27

- Add translations for 13 additional languages (Bulgarian, Czech, German, Spanish, Finnish, French, Hungarian, Italian, Dutch, Portuguese, Russian, Swedish, and Ukrainian) alongside English and Polish, with improved locale tag matching.
- Refine plugin description wording to remove internal terminology.

## [0.2.7] - 2026-12-22

- Upgrade to @oaksjs/plugin 0.1.9 and @oaksjs/devtools 0.3.4, decouple init readiness, and coalesce ResizeObserver updates via requestAnimationFrame.
- Restore the selected row after loading or clearing filters and improve keyboard focus in the grid.
- Recover after a successful lookup, identify partial results on paper and prevent printing failed loads as empty lists.
- Send search changes to the host as you type so closing the pane does not discard a pending update.

## [0.2.6] - 2026-12-21

### Changed

- Use natural Polish labels ("Data śmierci" and "Miejsce śmierci") for death date and death place columns

## [0.2.5] - 2026-12-21

### Changed

- Fix narrow-pane layout so birth and death years stay visible without truncation, outside-filter badges clamp cleanly, and sticky action buttons do not collide with place text
- Unify compact date formatting across OAKS plugins and show an in-pane error alert when all remote queries fail on a lazy data source
- Improve keyboard and screen-reader accessibility with active row tracking, pinned footer row counts, error alerts, and cleaner multi-page print pagination

## [0.2.4] - 2026-12-20

### Changed

- Catch non-`CANCELLED` `getAll` errors inside `loadData()` and render an in-pane error state while still completing `onInit`
- Improve dark-mode surface hierarchy (`--oaks-surface-solid`), use a neutral compact root dot below `420px`, clamp `.pl-outside-badge` in narrow panes, and align `.pl-col-actions` width to `32px`
- Add `aria-rowcount` / `aria-rowindex` grid attributes, wire `Home`/`End`/`PageUp`/`PageDown` keyboard navigation, and debounce `persistPluginState()` during search input
- Adopt `@oaksjs/plugin@^0.1.6` helpers (`isPartialSubgraph`, `mergeSimpleData`, `sanitizeSex`, `autoMountPlugin`) and `@oaksjs/devtools@^0.3.2`, update `README.md` manifest URL, and expand unit/lifecycle tests

## [0.2.3] - 2026-12-20

### Changed

- Fix async data-merge and selection races on lazy sources, preserve cached profiles when root clears, use `mergeSettings` for default resets, and ignore double-clicks on root action buttons
- Improve narrow-pane and dark-mode layout: clip overflowing headers, render compact root badges below 420px, center empty states, use theme-aware shadows, and avoid duplicating `fullName` in empty cells
- Fix keyboard navigation order from the sticky out-of-filter footer, restore table focus across virtual re-renders, add `role="grid"` with localized `aria-label`, and remove unused `qualBetween` i18n key
- Adopt `@oaksjs/plugin@^0.1.5` and `@oaksjs/devtools@^0.3.1`, export `createPersonListPluginCallbacks()`, and add full OAKS protocol & lifecycle tests

## [0.2.2] - 2026-12-20

### Changed

- Sanitize `sex` attributes in HTML/print output, add localized `N.N.` fallback, and cancel in-flight lookups safely on destroy
- Hide redundant root action on the active root row, add a subtle root badge, and make the actions column sticky in narrow panes
- Fix `Enter` keydown on focused buttons, move `aria-sort` to `<th>`, add `:focus-visible` outlines, persist search filter, and adopt `@oaksjs/plugin@^0.1.4`

## [0.2.1] - 2026-12-20

### Changed

- Jump immediately when scrolling to a distant selected person while keeping smooth scrolling for nearby rows
- Mount inside `#app`, adopt `--oaks-*` theme tokens and `color-scheme`, and make the partial-source notice dismissible
- Remove duplicated sort controls from host settings and persist column-header sort state via OAKS `pluginState`
- Add `createRenderController()` cancellation and `onDestroy()` cleanup

## [0.2.0] - 2026-12-19

### Changed

- Reworked virtualized table rendering with fixed `<colgroup>` layout and pre-sorted filtering for instant responsiveness on 5,000+ person trees
- Moved the out-of-filter selected person row into a sticky `<tfoot>` (`position: sticky; bottom: 0`) so clicking or double-clicking filtered rows causes zero layout shift
- Updated sex color-coding to keep clean white/dark row backgrounds with a crisp colored strip on the left
- Preserved row DOM nodes on selection so double-click to set root works reliably across all views
- Reordered host settings so Birth place, Death place, Birth date, and Death date appear in the quick settings bar while Sorting stays in All options
- Upgraded to `@oaksjs/plugin@^0.1.3` and `@oaksjs/devtools@^0.3.0` with auto-discovered Polish `PLUGIN_README.pl.md`

## [0.1.0] - 2026-12-19

### Added

- Initial release of Person List (`person-list-oaks`) with unified search/filtering, configurable columns, sex color-coding, sorting, auto-scroll to selected person, light/dark themes, EN/PL localization, and printable HTML export
