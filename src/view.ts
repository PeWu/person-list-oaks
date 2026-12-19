/**
 * Virtualized, theme-aware Person List DOM view and printable HTML exporter.
 */

import type { Sex, SettingsValues, ThemeMode } from '@oaksjs/plugin';
import { escapeHtml } from './format.js';
import {
  tr,
  type SexColorStyle,
  type SortDirection,
  type SortField,
  type Strings,
} from './i18n.js';
import type { ListViewResult, PersonRow } from './model.js';

export type ColumnId =
  'lastName' | 'firstName' | 'fullName' | 'birthDate' | 'birthPlace' | 'deathDate' | 'deathPlace';

export interface ColumnDef {
  id: ColumnId;
  label: string;
  sortable?: SortField;
  gridTrack: string;
}

export interface ViewCallbacks {
  onQueryChange(query: string): void;
  onSortChange(sortBy: SortField, sortDirection: SortDirection): void;
  onSelectPerson(personId: string): void;
  onSetRootPerson(personId: string): void;
  onDismissNotice(): void;
}

export interface ViewRenderState {
  list: ListViewResult;
  query: string;
  sortBy: SortField;
  sortDirection: SortDirection;
  rootPersonId: string | null;
  selectedPersonId: string | null;
  locale: string;
  theme: ThemeMode;
  settings: SettingsValues;
  showPartialNotice: boolean;
}

const ROW_HEIGHT = 36;
const HEADER_HEIGHT = 34;
const OVERSCAN = 10;

const CSS = `
.pl-root {
  color-scheme: light;
  --bg: var(--oaks-bg, #ffffff);
  --bg-subtle: var(--oaks-canvas, #f8fafc);
  --bg-hover: var(--oaks-surface-hover, #f1f5f9);
  --border: var(--oaks-border, #e2e8f0);
  --border-strong: var(--oaks-border-strong, #cbd5e1);
  --text: var(--oaks-text, #0f172a);
  --text-muted: var(--oaks-text-muted, #64748b);
  --accent: var(--oaks-accent, #2563eb);
  --accent-soft: var(--oaks-accent-soft, rgba(37, 99, 235, 0.14));
  --accent-text: var(--oaks-accent-text, #1d4ed8);
  --warn-bg: var(--oaks-warn-bg, #fffbeb);
  --warn-border: var(--oaks-warn-border, #f59e0b);
  --warn-text: var(--oaks-warn-text, #92400e);
  --warn-badge-bg: #fef3c7;
  --notice-bg: var(--oaks-info-bg, #eff6ff);
  --notice-border: var(--oaks-info-border, #bfdbfe);
  --notice-text: var(--oaks-info-text, #1e40af);
  --input-bg: var(--oaks-bg, #ffffff);
  --header-bg: var(--oaks-surface-hover, #f1f5f9);
  --shadow-sticky: 0 2px 6px rgba(15, 23, 42, 0.08);
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--bg);
  color: var(--text);
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-size: 13px;
  line-height: 1.35;
  box-sizing: border-box;
  overflow: hidden;
}
.pl-root[data-theme="dark"] {
  color-scheme: dark;
  --bg: var(--oaks-bg, #0f172a);
  --bg-subtle: #1e293b;
  --bg-hover: #1e293b;
  --border: var(--oaks-border, #334155);
  --border-strong: var(--oaks-border-strong, #475569);
  --text: var(--oaks-text, #f1f5f9);
  --text-muted: var(--oaks-text-muted, #94a3b8);
  --accent: var(--oaks-accent, #60a5fa);
  --accent-soft: var(--oaks-accent-soft, rgba(96, 165, 250, 0.2));
  --accent-text: var(--oaks-accent-text, #93c5fd);
  --warn-bg: var(--oaks-warn-bg, #292014);
  --warn-border: var(--oaks-warn-border, #d97706);
  --warn-text: var(--oaks-warn-text, #fcd34d);
  --warn-badge-bg: rgba(245, 158, 11, 0.2);
  --notice-bg: var(--oaks-info-bg, #172554);
  --notice-border: var(--oaks-info-border, #1d4ed8);
  --notice-text: var(--oaks-info-text, #bfdbfe);
  --input-bg: #1e293b;
  --header-bg: #1e293b;
  --shadow-sticky: 0 2px 8px rgba(0, 0, 0, 0.35);
}
.pl-root *, .pl-root *::before, .pl-root *::after {
  box-sizing: border-box;
}
.pl-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
  background: var(--bg-subtle);
  flex-shrink: 0;
}
.pl-search-wrap {
  position: relative;
  flex: 1 1 180px;
  min-width: 140px;
  display: flex;
  align-items: center;
}
.pl-search-icon {
  position: absolute;
  left: 9px;
  color: var(--text-muted);
  pointer-events: none;
  display: flex;
  align-items: center;
}
.pl-search-input {
  width: 100%;
  height: 30px;
  padding: 0 28px 0 30px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--input-bg);
  color: var(--text);
  font-size: 13px;
  outline: none;
}
.pl-search-input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-soft);
}
.pl-search-clear {
  position: absolute;
  right: 4px;
  width: 22px;
  height: 22px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  border-radius: 4px;
  cursor: pointer;
  display: none;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  line-height: 1;
}
.pl-search-clear:hover {
  background: var(--bg-hover);
  color: var(--text);
}
.pl-search-clear.visible {
  display: flex;
}
.pl-controls {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}
.pl-sort-select {
  height: 30px;
  padding: 0 8px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--input-bg);
  color: var(--text);
  font-size: 12px;
  cursor: pointer;
}
.pl-sort-dir {
  height: 30px;
  width: 30px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  background: var(--input-bg);
  color: var(--text);
  font-size: 13px;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.pl-sort-dir:hover {
  background: var(--bg-hover);
}
.pl-set-root {
  display: none;
  height: 30px;
  padding: 0 10px;
  border: 1px solid var(--accent);
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent-text);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
}
.pl-set-root.visible {
  display: inline-flex;
  align-items: center;
}
.pl-set-root:hover {
  background: var(--accent);
  color: #ffffff;
}
.pl-sort-select:focus-visible,
.pl-sort-dir:focus-visible,
.pl-set-root:focus-visible,
.pl-search-clear:focus-visible,
.pl-notice-close:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}
.pl-count {
  font-size: 12px;
  font-weight: 600;
  color: var(--text-muted);
  white-space: nowrap;
  padding: 0 4px;
  font-variant-numeric: tabular-nums;
}
.pl-notice {
  display: none;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 10px;
  background: var(--notice-bg);
  border-bottom: 1px solid var(--notice-border);
  color: var(--notice-text);
  font-size: 12px;
  flex-shrink: 0;
}
.pl-notice.visible {
  display: flex;
}
.pl-notice-close {
  border: none;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
}
.pl-notice-close:hover {
  background: rgba(128, 128, 128, 0.15);
}
.pl-scroll {
  flex: 1 1 auto;
  overflow: auto;
  position: relative;
  outline: none;
}
.pl-table-wrap {
  min-width: 100%;
  width: max-content;
}
.pl-header {
  position: sticky;
  top: 0;
  z-index: 4;
  display: grid;
  height: ${HEADER_HEIGHT}px;
  align-items: center;
  background: var(--header-bg);
  border-bottom: 1px solid var(--border-strong);
  border-left: 4px solid transparent;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.03em;
  color: var(--text-muted);
  user-select: none;
}
.pl-header-cell {
  padding: 0 10px;
  height: 100%;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.pl-header-cell.sortable {
  cursor: pointer;
}
.pl-header-cell.sortable:hover {
  color: var(--text);
  background: var(--bg-hover);
}
.pl-header-cell.sorted {
  color: var(--accent);
}
.pl-sort-arrow {
  font-size: 10px;
  opacity: 0.9;
}
.pl-pinned-slot {
  position: sticky;
  top: ${HEADER_HEIGHT}px;
  z-index: 3;
  display: none;
  background: var(--bg);
  box-shadow: var(--shadow-sticky);
}
.pl-pinned-slot.visible {
  display: block;
}
.pl-body {
  position: relative;
  width: 100%;
}
.pl-rows {
  position: absolute;
  left: 0;
  right: 0;
  top: 0;
}
.pl-row {
  display: grid;
  height: ${ROW_HEIGHT}px;
  align-items: center;
  border-bottom: 1px solid var(--border);
  border-left: 4px solid var(--row-accent, transparent);
  background: var(--row-bg, var(--bg));
  cursor: pointer;
  user-select: none;
  transition: background-color 80ms ease;
}
.pl-row:hover {
  background: var(--row-hover-bg, var(--bg-hover));
}
.pl-row.selected {
  background: var(--row-selected-bg, var(--accent-soft));
  box-shadow: inset 0 0 0 1.5px var(--accent);
}
.pl-row.selected .pl-cell-name {
  font-weight: 600;
}
.pl-row.out-of-filter {
  border-bottom: 2px dashed var(--warn-border);
  background: var(--warn-bg);
  box-shadow: inset 0 0 0 1.5px var(--warn-border);
}
.pl-row.out-of-filter .pl-cell {
  opacity: 0.85;
}
.pl-cell {
  padding: 0 10px;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}
.pl-cell-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.pl-cell-muted {
  color: var(--text-muted);
}
.pl-badge-oof {
  flex-shrink: 0;
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  border: 1px solid var(--warn-border);
  background: var(--warn-badge-bg);
  color: var(--warn-text);
  letter-spacing: 0.01em;
}
.pl-empty {
  padding: 28px 16px;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}
`;

/** Resolves the active visible columns from plugin settings (never empty). */
export function getVisibleColumns(settings: SettingsValues, s: Strings): ColumnDef[] {
  const cols: ColumnDef[] = [];
  if (Boolean(settings.showLastName ?? true)) {
    cols.push({
      id: 'lastName',
      label: s.colLastName,
      sortable: 'lastName',
      gridTrack: 'minmax(120px, 1.15fr)',
    });
  }
  if (Boolean(settings.showFirstName ?? true)) {
    cols.push({
      id: 'firstName',
      label: s.colFirstName,
      sortable: 'firstName',
      gridTrack: 'minmax(120px, 1.15fr)',
    });
  }
  if (Boolean(settings.showBirthDate ?? true)) {
    cols.push({
      id: 'birthDate',
      label: s.colBirthDate,
      sortable: 'birthDate',
      gridTrack: 'minmax(96px, 0.85fr)',
    });
  }
  if (Boolean(settings.showBirthPlace ?? true)) {
    cols.push({
      id: 'birthPlace',
      label: s.colBirthPlace,
      gridTrack: 'minmax(130px, 1.25fr)',
    });
  }
  if (Boolean(settings.showDeathDate ?? true)) {
    cols.push({
      id: 'deathDate',
      label: s.colDeathDate,
      gridTrack: 'minmax(96px, 0.85fr)',
    });
  }
  if (Boolean(settings.showDeathPlace ?? true)) {
    cols.push({
      id: 'deathPlace',
      label: s.colDeathPlace,
      gridTrack: 'minmax(130px, 1.25fr)',
    });
  }

  if (cols.length === 0) {
    cols.push({
      id: 'fullName',
      label: s.colName,
      sortable: 'lastName',
      gridTrack: 'minmax(180px, 1fr)',
    });
  }

  return cols;
}

/** Validates a CSS color string from settings, falling back when malformed. */
function safeHexColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

/** Returns the configured color for a person's sex, or `null` when sex color-coding is disabled. */
export function resolveSexColor(sex: Sex, settings: SettingsValues): string | null {
  if (!Boolean(settings.colorBySex ?? true)) return null;
  switch (sex) {
    case 'M':
      return safeHexColor(settings.maleColor, '#3b82f6');
    case 'F':
      return safeHexColor(settings.femaleColor, '#ec4899');
    case 'X':
      return safeHexColor(settings.otherColor, '#8b5cf6');
    default:
      return safeHexColor(settings.unknownColor, '#94a3b8');
  }
}

/** Returns the inline style string for a row's sex color-coding. */
function rowColorStyle(
  sex: Sex,
  settings: SettingsValues,
  isOutOfFilter: boolean,
  gridTemplate: string,
): string {
  const parts = [`grid-template-columns:${gridTemplate}`];
  const color = resolveSexColor(sex, settings);
  if (color) {
    parts.push(`--row-accent:${color}`);
    const style = (settings.sexColorStyle as SexColorStyle) || 'tint';
    if (style === 'tint' && !isOutOfFilter) {
      parts.push(`--row-bg:color-mix(in srgb, ${color} 10%, var(--bg))`);
      parts.push(`--row-hover-bg:color-mix(in srgb, ${color} 18%, var(--bg))`);
      parts.push(`--row-selected-bg:color-mix(in srgb, ${color} 24%, var(--bg))`);
    }
  }
  return parts.join(';');
}

/** Extracts display text for a given column cell. */
function cellValue(row: PersonRow, colId: ColumnId, s: Strings): string {
  switch (colId) {
    case 'lastName':
      return row.lastName;
    case 'firstName':
      return row.firstName;
    case 'fullName':
      return row.fullName || s.unknownName;
    case 'birthDate':
      return row.birthDateText;
    case 'birthPlace':
      return row.birthPlace;
    case 'deathDate':
      return row.deathDateText;
    case 'deathPlace':
      return row.deathPlace;
  }
}

/** Renders a single row's HTML markup. */
function renderRowHtml(
  row: PersonRow,
  columns: ColumnDef[],
  gridTemplate: string,
  options: {
    selected: boolean;
    outOfFilter: boolean;
    settings: SettingsValues;
    s: Strings;
  },
): string {
  const { selected, outOfFilter, settings, s } = options;
  const classes = ['pl-row'];
  if (selected) classes.push('selected');
  if (outOfFilter) classes.push('out-of-filter');

  const style = rowColorStyle(row.sex, settings, outOfFilter, gridTemplate);
  const titleAttr = outOfFilter ? s.notInFilterTooltip : s.rowTooltip;

  const cells = columns
    .map((col, idx) => {
      const val = cellValue(row, col.id, s);
      const isNameCol = col.id === 'lastName' || col.id === 'firstName' || col.id === 'fullName';
      const displayVal = val || (idx === 0 && !row.lastName && !row.firstName ? s.unknownName : '');
      const muted = !val && (col.id === 'birthDate' || col.id === 'deathDate');
      const badge =
        outOfFilter && idx === 0
          ? `<span class="pl-badge-oof" title="${escapeHtml(s.notInFilterTooltip)}">${escapeHtml(s.notInFilterBadge)}</span>`
          : '';
      return `<div class="pl-cell${isNameCol ? ' pl-cell-name' : ''}${muted ? ' pl-cell-muted' : ''}" title="${escapeHtml(displayVal)}"><span class="pl-cell-text">${escapeHtml(displayVal)}</span>${badge}</div>`;
    })
    .join('');

  return `<div class="${classes.join(' ')}" role="row" aria-selected="${selected ? 'true' : 'false'}" data-person-id="${escapeHtml(row.id)}" style="${style}" title="${escapeHtml(titleAttr)}">${cells}</div>`;
}

/**
 * Stateful, virtualized Person List UI mounted once into `#app`.
 * Preserves search input focus and scroll position across updates.
 */
export class PersonListView {
  private readonly root: HTMLDivElement;
  private readonly searchInput: HTMLInputElement;
  private readonly clearBtn: HTMLButtonElement;
  private readonly sortSelect: HTMLSelectElement;
  private readonly sortDirBtn: HTMLButtonElement;
  private readonly setRootBtn: HTMLButtonElement;
  private readonly countEl: HTMLSpanElement;
  private readonly noticeEl: HTMLDivElement;
  private readonly noticeTextEl: HTMLSpanElement;
  private readonly noticeCloseBtn: HTMLButtonElement;
  private readonly scrollEl: HTMLDivElement;
  private readonly headerEl: HTMLDivElement;
  private readonly pinnedSlotEl: HTMLDivElement;
  private readonly bodyEl: HTMLDivElement;
  private readonly rowsEl: HTMLDivElement;
  private readonly emptyEl: HTMLDivElement;

  private state: ViewRenderState | null = null;
  private columns: ColumnDef[] = [];
  private gridTemplate = '';
  private renderedRange: { start: number; end: number } | null = null;
  private rafId = 0;

  constructor(
    container: HTMLElement,
    private readonly callbacks: ViewCallbacks,
  ) {
    container.innerHTML = '';
    container.style.cssText = 'width:100%;height:100%;margin:0;padding:0;overflow:hidden;';

    const styleEl = document.createElement('style');
    styleEl.textContent = CSS;
    container.appendChild(styleEl);

    this.root = document.createElement('div');
    this.root.className = 'pl-root';
    this.root.innerHTML = `
      <div class="pl-toolbar">
        <div class="pl-search-wrap">
          <span class="pl-search-icon" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </span>
          <input type="text" class="pl-search-input" autocomplete="off" spellcheck="false" />
          <button type="button" class="pl-search-clear" aria-label="Clear">&times;</button>
        </div>
        <div class="pl-controls">
          <select class="pl-sort-select"></select>
          <button type="button" class="pl-sort-dir"></button>
          <button type="button" class="pl-set-root"></button>
          <span class="pl-count"></span>
        </div>
      </div>
      <div class="pl-notice" role="status">
        <span class="pl-notice-text"></span>
        <button type="button" class="pl-notice-close"></button>
      </div>
      <div class="pl-scroll" tabindex="0">
        <div class="pl-table-wrap" role="grid">
          <div class="pl-header" role="row"></div>
          <div class="pl-pinned-slot"></div>
          <div class="pl-body">
            <div class="pl-rows"></div>
          </div>
          <div class="pl-empty" style="display:none;"></div>
        </div>
      </div>
    `;
    container.appendChild(this.root);

    this.searchInput = this.root.querySelector('.pl-search-input')!;
    this.clearBtn = this.root.querySelector('.pl-search-clear')!;
    this.sortSelect = this.root.querySelector('.pl-sort-select')!;
    this.sortDirBtn = this.root.querySelector('.pl-sort-dir')!;
    this.setRootBtn = this.root.querySelector('.pl-set-root')!;
    this.countEl = this.root.querySelector('.pl-count')!;
    this.noticeEl = this.root.querySelector('.pl-notice')!;
    this.noticeTextEl = this.root.querySelector('.pl-notice-text')!;
    this.noticeCloseBtn = this.root.querySelector('.pl-notice-close')!;
    this.scrollEl = this.root.querySelector('.pl-scroll')!;
    this.headerEl = this.root.querySelector('.pl-header')!;
    this.pinnedSlotEl = this.root.querySelector('.pl-pinned-slot')!;
    this.bodyEl = this.root.querySelector('.pl-body')!;
    this.rowsEl = this.root.querySelector('.pl-rows')!;
    this.emptyEl = this.root.querySelector('.pl-empty')!;

    this.bindEvents();
  }

  private bindEvents() {
    this.searchInput.addEventListener('input', () => {
      this.callbacks.onQueryChange(this.searchInput.value);
    });
    this.searchInput.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && this.searchInput.value) {
        ev.preventDefault();
        this.searchInput.value = '';
        this.callbacks.onQueryChange('');
      }
    });
    this.clearBtn.addEventListener('click', () => {
      this.searchInput.value = '';
      this.callbacks.onQueryChange('');
      this.searchInput.focus();
    });

    this.sortSelect.addEventListener('change', () => {
      if (!this.state) return;
      const field = this.sortSelect.value as SortField;
      this.callbacks.onSortChange(field, this.state.sortDirection);
    });

    this.sortDirBtn.addEventListener('click', () => {
      if (!this.state) return;
      const nextDir: SortDirection = this.state.sortDirection === 'asc' ? 'desc' : 'asc';
      this.callbacks.onSortChange(this.state.sortBy, nextDir);
    });

    this.setRootBtn.addEventListener('click', () => {
      if (!this.state?.selectedPersonId) return;
      this.callbacks.onSetRootPerson(this.state.selectedPersonId);
    });

    this.noticeCloseBtn.addEventListener('click', () => {
      this.callbacks.onDismissNotice();
    });

    this.headerEl.addEventListener('click', (ev) => {
      if (!this.state) return;
      const cell = (ev.target as HTMLElement).closest<HTMLElement>('[data-sort-field]');
      if (!cell) return;
      const field = cell.dataset.sortField as SortField;
      const nextDir: SortDirection =
        this.state.sortBy === field ? (this.state.sortDirection === 'asc' ? 'desc' : 'asc') : 'asc';
      this.callbacks.onSortChange(field, nextDir);
    });

    const handleRowClick = (ev: MouseEvent) => {
      const row = (ev.target as HTMLElement).closest<HTMLElement>('.pl-row[data-person-id]');
      if (!row?.dataset.personId) return;
      this.callbacks.onSelectPerson(row.dataset.personId);
    };
    const handleRowDblClick = (ev: MouseEvent) => {
      const row = (ev.target as HTMLElement).closest<HTMLElement>('.pl-row[data-person-id]');
      if (!row?.dataset.personId) return;
      this.callbacks.onSetRootPerson(row.dataset.personId);
    };
    this.rowsEl.addEventListener('click', handleRowClick);
    this.rowsEl.addEventListener('dblclick', handleRowDblClick);
    this.pinnedSlotEl.addEventListener('click', handleRowClick);
    this.pinnedSlotEl.addEventListener('dblclick', handleRowDblClick);

    this.scrollEl.addEventListener('scroll', () => {
      if (this.rafId) return;
      this.rafId = requestAnimationFrame(() => {
        this.rafId = 0;
        this.renderVisibleRows(false);
      });
    });

    this.scrollEl.addEventListener('keydown', (ev) => {
      if (!this.state) return;
      if (ev.key === 'Enter' && this.state.selectedPersonId) {
        ev.preventDefault();
        this.callbacks.onSetRootPerson(this.state.selectedPersonId);
        return;
      }
      if (this.state.list.rows.length === 0) return;
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      ev.preventDefault();
      const { rows, selectedIndex } = this.state.list;
      let nextIdx: number;
      if (ev.key === 'ArrowDown') {
        nextIdx = selectedIndex < 0 ? 0 : Math.min(rows.length - 1, selectedIndex + 1);
      } else {
        nextIdx = selectedIndex < 0 ? rows.length - 1 : Math.max(0, selectedIndex - 1);
      }
      const nextRow = rows[nextIdx];
      if (nextRow) {
        this.callbacks.onSelectPerson(nextRow.id);
        this.scrollToIndex(nextIdx, 'auto');
      }
    });
  }

  /** Updates the view with new state and optionally auto-scrolls to the selected person. */
  render(nextState: ViewRenderState, options?: { autoScroll?: boolean }) {
    this.state = nextState;
    const s = tr(nextState.locale);

    this.root.dataset.theme = nextState.theme;
    document.documentElement.dataset.theme = nextState.theme;
    document.documentElement.style.colorScheme = nextState.theme === 'dark' ? 'dark' : 'light';

    // Toolbar controls (preserve search input focus/selection)
    this.searchInput.placeholder = s.searchPlaceholder;
    if (this.searchInput.value !== nextState.query) {
      this.searchInput.value = nextState.query;
    }
    this.clearBtn.title = s.clearSearch;
    this.clearBtn.setAttribute('aria-label', s.clearSearch);
    this.clearBtn.classList.toggle('visible', nextState.query.length > 0);

    // Sort select options
    this.sortSelect.title = s.sortByLabel;
    this.sortSelect.setAttribute('aria-label', s.sortByLabel);
    const sortOptions: Array<{ value: SortField; label: string }> = [
      { value: 'lastName', label: s.colLastName },
      { value: 'firstName', label: s.colFirstName },
      { value: 'birthDate', label: s.colBirthDate },
    ];
    if (this.sortSelect.options.length !== sortOptions.length) {
      this.sortSelect.innerHTML = sortOptions
        .map((o) => `<option value="${o.value}">${escapeHtml(o.label)}</option>`)
        .join('');
    } else {
      sortOptions.forEach((o, i) => {
        if (this.sortSelect.options[i]!.textContent !== o.label) {
          this.sortSelect.options[i]!.textContent = o.label;
        }
      });
    }
    this.sortSelect.value = nextState.sortBy;

    this.sortDirBtn.textContent = nextState.sortDirection === 'asc' ? '↑' : '↓';
    this.sortDirBtn.title = `${s.toggleSortDir} (${nextState.sortDirection === 'asc' ? s.sortAsc : s.sortDesc})`;
    this.sortDirBtn.setAttribute('aria-label', this.sortDirBtn.title);

    const canSetRoot = Boolean(
      nextState.selectedPersonId && nextState.selectedPersonId !== nextState.rootPersonId,
    );
    this.setRootBtn.textContent = s.setRoot;
    this.setRootBtn.classList.toggle('visible', canSetRoot);

    const hasFilter = nextState.query.trim().length > 0;
    this.countEl.textContent = hasFilter
      ? s.countFiltered(nextState.list.matchedCount, nextState.list.totalCount)
      : s.countTotal(nextState.list.totalCount);

    // Partial source notice
    this.noticeTextEl.textContent = s.partialNotice;
    this.noticeCloseBtn.textContent = s.dismissNotice;
    this.noticeEl.classList.toggle('visible', nextState.showPartialNotice);

    // Columns & Header
    this.columns = getVisibleColumns(nextState.settings, s);
    this.gridTemplate = this.columns.map((c) => c.gridTrack).join(' ');
    this.headerEl.style.gridTemplateColumns = this.gridTemplate;
    this.headerEl.innerHTML = this.columns
      .map((col) => {
        const isSorted = col.sortable === nextState.sortBy;
        const arrow = isSorted ? (nextState.sortDirection === 'asc' ? '▲' : '▼') : '';
        const classes = ['pl-header-cell'];
        if (col.sortable) classes.push('sortable');
        if (isSorted) classes.push('sorted');
        const ariaSort = isSorted
          ? nextState.sortDirection === 'asc'
            ? 'ascending'
            : 'descending'
          : 'none';
        const sortAttr = col.sortable ? ` data-sort-field="${col.sortable}"` : '';
        return `<div class="${classes.join(' ')}" role="columnheader" aria-sort="${ariaSort}"${sortAttr}><span>${escapeHtml(col.label)}</span>${arrow ? `<span class="pl-sort-arrow">${arrow}</span>` : ''}</div>`;
      })
      .join('');

    // Pinned selected row when excluded by active filter
    if (nextState.list.pinnedSelectedRow) {
      this.pinnedSlotEl.innerHTML = renderRowHtml(
        nextState.list.pinnedSelectedRow,
        this.columns,
        this.gridTemplate,
        {
          selected: true,
          outOfFilter: true,
          settings: nextState.settings,
          s,
        },
      );
      this.pinnedSlotEl.classList.add('visible');
    } else {
      this.pinnedSlotEl.innerHTML = '';
      this.pinnedSlotEl.classList.remove('visible');
    }

    // Body height & empty state
    const totalHeight = nextState.list.rows.length * ROW_HEIGHT;
    this.bodyEl.style.height = `${totalHeight}px`;

    if (nextState.list.rows.length === 0) {
      this.emptyEl.style.display = 'block';
      this.emptyEl.textContent = nextState.list.totalCount === 0 ? s.emptyDataset : s.noMatches;
      this.rowsEl.innerHTML = '';
      this.renderedRange = null;
    } else {
      this.emptyEl.style.display = 'none';
      this.renderVisibleRows(true);
    }

    if (options?.autoScroll && nextState.list.selectedIndex >= 0) {
      this.scrollToIndex(nextState.list.selectedIndex, 'smooth');
    }
  }

  /** Renders only the rows currently visible in the scroll viewport (plus overscan). */
  private renderVisibleRows(force: boolean) {
    if (!this.state) return;
    const rows = this.state.list.rows;
    if (rows.length === 0) return;

    const scrollTop = this.scrollEl.scrollTop;
    const viewportHeight = Math.max(this.scrollEl.clientHeight, 300);
    const start = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
    const end = Math.min(
      rows.length,
      Math.ceil((scrollTop + viewportHeight) / ROW_HEIGHT) + OVERSCAN,
    );

    if (
      !force &&
      this.renderedRange &&
      this.renderedRange.start === start &&
      this.renderedRange.end === end
    ) {
      return;
    }
    this.renderedRange = { start, end };

    const s = tr(this.state.locale);
    const selectedId = this.state.selectedPersonId;
    const htmlParts: string[] = [];
    for (let i = start; i < end; i++) {
      const row = rows[i]!;
      htmlParts.push(
        renderRowHtml(row, this.columns, this.gridTemplate, {
          selected: row.id === selectedId,
          outOfFilter: false,
          settings: this.state.settings,
          s,
        }),
      );
    }
    this.rowsEl.style.transform = `translateY(${start * ROW_HEIGHT}px)`;
    this.rowsEl.innerHTML = htmlParts.join('');
  }

  /** Smoothly scrolls the list so that the row at `index` is visible (centered if out of view). */
  scrollToIndex(index: number, behavior: ScrollBehavior = 'smooth') {
    if (index < 0 || !this.state || index >= this.state.list.rows.length) return;
    const rowTop = index * ROW_HEIGHT;
    const rowBottom = rowTop + ROW_HEIGHT;
    const stickyTop = HEADER_HEIGHT + (this.state.list.pinnedSelectedRow ? ROW_HEIGHT : 0);
    const visibleTop = this.scrollEl.scrollTop;
    const visibleHeight = Math.max(this.scrollEl.clientHeight - stickyTop, ROW_HEIGHT);
    const visibleBottom = visibleTop + visibleHeight;

    if (rowTop >= visibleTop && rowBottom <= visibleBottom) {
      return;
    }

    const targetTop = Math.max(0, rowTop - (visibleHeight - ROW_HEIGHT) / 2);
    this.scrollEl.scrollTo({ top: targetTop, behavior });
  }

  destroy() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  }
}

/** Renders a clean standalone printable HTML document for the current filtered/sorted list. */
export function renderPrintHtml(state: ViewRenderState): string {
  const s = tr(state.locale);
  const lang = state.locale.startsWith('pl') ? 'pl' : 'en';
  const columns = getVisibleColumns(state.settings, s);
  const colorStyle = (state.settings.sexColorStyle as SexColorStyle) || 'tint';

  const headerCells = columns.map((c) => `<th>${escapeHtml(c.label)}</th>`).join('');
  const renderPrintRow = (row: PersonRow, outOfFilter: boolean) => {
    const color = resolveSexColor(row.sex, state.settings);
    const bgStyle = outOfFilter
      ? 'background:#fffbeb;'
      : color && colorStyle === 'tint'
        ? `background:color-mix(in srgb, ${color} 10%, #ffffff);`
        : '';
    const borderStyle = color ? `border-left:4px solid ${color};` : '';
    const cells = columns
      .map((c, i) => {
        const val = cellValue(row, c.id, s);
        const badge =
          outOfFilter && i === 0
            ? ` <span style="font-size:10px;padding:1px 5px;border:1px solid #f59e0b;border-radius:999px;background:#fef3c7;color:#92400e;">${escapeHtml(s.notInFilterBadge)}</span>`
            : '';
        return `<td>${escapeHtml(val)}${badge}</td>`;
      })
      .join('');
    return `<tr style="${borderStyle}${bgStyle}">${cells}</tr>`;
  };

  const bodyRows = [
    ...(state.list.pinnedSelectedRow ? [renderPrintRow(state.list.pinnedSelectedRow, true)] : []),
    ...state.list.rows.map((r) => renderPrintRow(r, false)),
  ].join('');

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(s.printTitle)}</title>
<style>
  body { margin: 20px; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; background: #fff; font-size: 12px; }
  h1 { font-size: 18px; margin: 0 0 12px; }
  table { width: 100%; border-collapse: collapse; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid #e2e8f0; }
  th { background: #f1f5f9; font-size: 11px; text-transform: uppercase; letter-spacing: 0.03em; color: #475569; }
</style>
</head>
<body>
  <h1>${escapeHtml(s.printTitle)} (${state.list.matchedCount})</h1>
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;
}
