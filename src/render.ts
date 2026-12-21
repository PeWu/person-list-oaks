/**
 * Virtualized DOM table rendering and sticky-aware auto-scroll helpers for `person-list-oaks`.
 */

import { escapeHtml, sanitizeSex } from '@oaksjs/plugin/helpers';
import type { PersonListStrings } from './i18n';
import type { ColumnKey, DisplayList, PersonListOptions, PersonRow, SortField } from './types';

/** Fixed row height in CSS pixels used for O(1) virtual scroll calculations. */
export const ROW_HEIGHT = 33;

/** Extra rows rendered above and below the visible viewport for smooth scrolling. */
export const VIRTUAL_OVERSCAN = 12;

/** Maximum row distance for smooth scrolling; longer jumps scroll immediately. */
export const SMOOTH_SCROLL_MAX_ROWS = 50;

/** Ordered list of all configurable table columns. */
export const ALL_COLUMNS: readonly ColumnKey[] = [
  'lastName',
  'firstName',
  'birthDate',
  'birthPlace',
  'deathDate',
  'deathPlace',
];

const COLUMN_WEIGHTS: Record<ColumnKey | 'fullName', { weight: number; minPx: number }> = {
  lastName: { weight: 17, minPx: 92 },
  firstName: { weight: 15, minPx: 82 },
  birthDate: { weight: 17, minPx: 104 },
  birthPlace: { weight: 20, minPx: 110 },
  deathDate: { weight: 17, minPx: 104 },
  deathPlace: { weight: 20, minPx: 110 },
  fullName: { weight: 100, minPx: 140 },
};

const ACTIONS_COL_PX = 32;

/** Generates a deterministic, HTML-safe DOM `id` for a person table row. */
export function personRowDomId(personId: string): string {
  return `pl-row-${encodeURIComponent(personId).replace(/%/g, '_')}`;
}

const TARGET_SVG =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="12" cy="12" r="8"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>' +
  '</svg>';

/** Computed slice of matched rows to mount into the DOM. */
export interface VirtualRange {
  startIndex: number;
  endIndex: number;
  topSpacerPx: number;
  bottomSpacerPx: number;
}

/** Returns true when a person has neither a given name nor a surname. */
export function isUnnamedRow(row: PersonRow): boolean {
  return !row.lastName && !row.firstName;
}

/** Returns the first visible name column in `cols`, if any. */
export function findFirstNameColumn(
  cols: readonly (ColumnKey | 'fullName')[],
): ColumnKey | 'fullName' | undefined {
  return cols.find((col) => col === 'lastName' || col === 'firstName' || col === 'fullName');
}

/** Returns the display cell text for a row/column, substituting localized `N.N.` for unnamed people. */
export function formatCellValue(
  row: PersonRow,
  col: ColumnKey | 'fullName',
  firstNameCol: ColumnKey | 'fullName' | undefined,
  strings: PersonListStrings,
): string {
  if (col === firstNameCol && isUnnamedRow(row)) {
    return strings.unnamedPerson;
  }
  return columnCellValue(row, col);
}

/** Returns the active columns in display order (falling back to a full-name column if all are hidden). */
export function resolveVisibleColumns(
  columns: Record<ColumnKey, boolean>,
): Array<ColumnKey | 'fullName'> {
  const visible = ALL_COLUMNS.filter((key) => columns[key]);
  return visible.length > 0 ? visible : ['fullName'];
}

/** Returns the localized column header label for a column key. */
export function columnLabel(col: ColumnKey | 'fullName', strings: PersonListStrings): string {
  switch (col) {
    case 'lastName':
      return strings.colLastName;
    case 'firstName':
      return strings.colFirstName;
    case 'birthDate':
      return strings.colBirthDate;
    case 'birthPlace':
      return strings.colBirthPlace;
    case 'deathDate':
      return strings.colDeathDate;
    case 'deathPlace':
      return strings.colDeathPlace;
    case 'fullName':
      return strings.colNameFallback;
  }
}

/** Returns the sortable field corresponding to a column key, or `null` if not sortable. */
export function columnSortField(col: ColumnKey | 'fullName'): SortField | null {
  if (col === 'lastName' || col === 'firstName' || col === 'birthDate') return col;
  return null;
}

/** Returns the text value for a given person row and column key. */
export function columnCellValue(row: PersonRow, col: ColumnKey | 'fullName'): string {
  switch (col) {
    case 'lastName':
      return row.lastName;
    case 'firstName':
      return row.firstName;
    case 'birthDate':
      return row.birthDateText;
    case 'birthPlace':
      return row.birthPlace;
    case 'deathDate':
      return row.deathDateText;
    case 'deathPlace':
      return row.deathPlace;
    case 'fullName':
      return row.fullName;
  }
}

/** Builds a `<colgroup>` HTML fragment and minimum table width for jitter-free fixed column layout. */
export function renderColGroupHtml(columns: Record<ColumnKey, boolean>): {
  colGroupHtml: string;
  minWidthPx: number;
} {
  const cols = resolveVisibleColumns(columns);
  const totalWeight = cols.reduce((sum, col) => sum + COLUMN_WEIGHTS[col].weight, 0);
  const minWidthPx = cols.reduce((sum, col) => sum + COLUMN_WEIGHTS[col].minPx, 0) + ACTIONS_COL_PX;

  const colTags = cols.map((col) => {
    const pct = ((COLUMN_WEIGHTS[col].weight / totalWeight) * 100).toFixed(2);
    return `<col style="width:calc((100% - ${ACTIONS_COL_PX}px) * ${pct} / 100)">`;
  });
  colTags.push(`<col style="width:${ACTIONS_COL_PX}px">`);
  return { colGroupHtml: colTags.join(''), minWidthPx };
}

/** Renders the `<thead>` HTML for the currently visible columns and active sort state. */
export function renderTableHeadHtml(
  options: PersonListOptions,
  strings: PersonListStrings,
): string {
  const cols = resolveVisibleColumns(options.columns);
  const cells = cols.map((col) => {
    const label = columnLabel(col, strings);
    const sortField = columnSortField(col);
    if (!sortField) {
      return `<th scope="col"><span class="pl-th-label">${escapeHtml(label)}</span></th>`;
    }
    const isActive = options.sortBy === sortField;
    const ariaSort = isActive
      ? options.sortDirection === 'asc'
        ? 'ascending'
        : 'descending'
      : 'none';
    const icon = isActive ? (options.sortDirection === 'asc' ? '▲' : '▼') : '⇅';
    const nextTitle =
      isActive && options.sortDirection === 'asc'
        ? strings.sortDescTitle(label)
        : strings.sortAscTitle(label);
    return (
      `<th scope="col" aria-sort="${ariaSort}">` +
      `<button type="button" class="pl-sort-btn" data-sort-field="${sortField}" title="${escapeHtml(nextTitle)}">` +
      `<span>${escapeHtml(label)}</span>` +
      `<span class="pl-sort-icon" aria-hidden="true">${icon}</span>` +
      `</button>` +
      `</th>`
    );
  });
  cells.push(
    `<th scope="col" class="pl-col-actions" aria-label="${escapeHtml(strings.colActions)}"></th>`,
  );
  return `<tr>${cells.join('')}</tr>`;
}

/** Computes the slice of matched rows visible for a given scroll container geometry. */
export function computeVirtualRange(params: {
  totalRows: number;
  scrollTop: number;
  viewportHeight: number;
  headerHeight: number;
  footerHeight?: number;
  overscan?: number;
}): VirtualRange {
  const { totalRows, scrollTop, viewportHeight, headerHeight } = params;
  const footerHeight = params.footerHeight ?? 0;
  const overscan = params.overscan ?? VIRTUAL_OVERSCAN;
  if (totalRows === 0) {
    return { startIndex: 0, endIndex: 0, topSpacerPx: 0, bottomSpacerPx: 0 };
  }
  const effectiveScrollTop = Math.max(0, scrollTop);
  const visibleHeight = Math.max(ROW_HEIGHT * 10, viewportHeight - headerHeight - footerHeight);
  const startIndex = Math.max(0, Math.floor(effectiveScrollTop / ROW_HEIGHT) - overscan);
  const endIndex = Math.min(
    totalRows,
    Math.ceil((effectiveScrollTop + visibleHeight) / ROW_HEIGHT) + overscan,
  );
  return {
    startIndex,
    endIndex,
    topSpacerPx: startIndex * ROW_HEIGHT,
    bottomSpacerPx: Math.max(0, (totalRows - endIndex) * ROW_HEIGHT),
  };
}

/** Computes the ideal `scrollTop` to bring `selectedPersonId` into view, or `null` if already visible. */
export function computeSelectedScrollTop(params: {
  display: DisplayList;
  selectedPersonId: string | null;
  currentScrollTop: number;
  viewportHeight: number;
  headerHeight: number;
  footerHeight?: number;
}): number | null {
  const { display, selectedPersonId, currentScrollTop, viewportHeight, headerHeight } = params;
  const footerHeight = params.footerHeight ?? 0;
  if (!selectedPersonId) return null;

  // Outside-filter selection is rendered in sticky `<tfoot>`, so it is always visible.
  if (display.outsideFilterSelected?.id === selectedPersonId) {
    return null;
  }

  const idx = display.matched.findIndex((row) => row.id === selectedPersonId);
  if (idx === -1) return null;

  const rowTop = idx * ROW_HEIGHT;
  const rowBottom = rowTop + ROW_HEIGHT;
  const visibleHeight = Math.max(ROW_HEIGHT, viewportHeight - headerHeight - footerHeight);

  if (rowTop >= currentScrollTop && rowBottom <= currentScrollTop + visibleHeight) {
    return null;
  }

  return Math.max(0, rowTop - Math.max(0, (visibleHeight - ROW_HEIGHT) / 2));
}

/**
 * Uses `'smooth'` only when the distance to scroll is within `maxSmoothRows` rows;
 * for longer jumps (e.g. across thousands of rows), falls back to `'auto'` so the
 * viewport jumps immediately instead of animating for several seconds.
 */
export function resolveScrollBehavior(
  currentScrollTop: number,
  targetScrollTop: number,
  requested: ScrollBehavior,
  rowHeight = ROW_HEIGHT,
  maxSmoothRows = SMOOTH_SCROLL_MAX_ROWS,
): ScrollBehavior {
  if (requested !== 'smooth') return requested;
  const distanceRows = Math.abs(targetScrollTop - currentScrollTop) / rowHeight;
  return distanceRows <= maxSmoothRows ? 'smooth' : 'auto';
}

/** Renders a single `<tr>` element HTML for a person row. */
function renderPersonRowHtml(params: {
  row: PersonRow;
  cols: Array<ColumnKey | 'fullName'>;
  isSelected: boolean;
  isRoot: boolean;
  isOutsideFilter: boolean;
  rowIndex?: number;
  strings: PersonListStrings;
}): string {
  const { row, cols, isSelected, isRoot, isOutsideFilter, rowIndex, strings } = params;
  const classes = ['pl-row'];
  if (isSelected) classes.push('pl-selected');
  if (isRoot) classes.push('pl-root-person');
  if (isOutsideFilter) classes.push('pl-outside-filter');

  const firstNameCol = findFirstNameColumn(cols);
  const unnamed = isUnnamedRow(row);

  const tds = cols.map((col, idx) => {
    const val = formatCellValue(row, col, firstNameCol, strings);
    const escaped = escapeHtml(val);
    const isDate = col === 'birthDate' || col === 'deathDate';
    const isPlace = col === 'birthPlace' || col === 'deathPlace';
    const isUnnamedCell = col === firstNameCol && unnamed;
    const cellClasses: string[] = [];
    if (isDate) cellClasses.push('pl-cell-date');
    else if (isPlace) cellClasses.push('pl-cell-muted');
    if (isUnnamedCell) cellClasses.push('pl-cell-unnamed');
    const cellClass = cellClasses.join(' ');
    const titleAttr = val ? ` title="${escaped}"` : '';

    if (idx === 0 && (isRoot || isOutsideFilter)) {
      const badges: string[] = [];
      if (isRoot) {
        badges.push(
          `<span class="pl-root-badge" title="${escapeHtml(strings.currentRootTitle)}">${escapeHtml(strings.currentRootBadge)}</span>`,
        );
      }
      if (isOutsideFilter) {
        badges.push(
          `<span class="pl-outside-badge" title="${escapeHtml(strings.outsideFilterTitle)}">${escapeHtml(strings.outsideFilterBadge)}</span>`,
        );
      }
      return (
        `<td class="${cellClass}"${titleAttr}>` +
        `<span class="pl-cell-primary">` +
        `<span class="pl-cell-text">${escaped}</span>` +
        `${badges.join('')}` +
        `</span>` +
        `</td>`
      );
    }

    return `<td class="${cellClass}"${titleAttr}>${escaped}</td>`;
  });

  if (isRoot) {
    tds.push('<td class="pl-col-actions"></td>');
  } else {
    tds.push(
      `<td class="pl-col-actions">` +
        `<button type="button" class="pl-root-btn" data-root-person-id="${escapeHtml(row.id)}" title="${escapeHtml(strings.setRootAction)}" aria-label="${escapeHtml(strings.setRootAction)}">${TARGET_SVG}</button>` +
        `</td>`,
    );
  }

  const safeSex = escapeHtml(sanitizeSex(row.sex));
  return (
    `<tr id="${personRowDomId(row.id)}" class="${classes.join(' ')}" data-person-id="${escapeHtml(row.id)}" data-sex="${safeSex}"` +
    `${isSelected ? ' aria-selected="true"' : ''}` +
    `${isRoot ? ' data-root="true"' : ''}` +
    `${isOutsideFilter ? ' data-outside-filter="true"' : ''}` +
    `${rowIndex !== undefined ? ` aria-rowindex="${rowIndex}"` : ''}>` +
    `${tds.join('')}` +
    `</tr>`
  );
}

/** Renders the sticky `<tfoot>` HTML when the selected person is excluded by the active filter. */
export function renderTableFootHtml(params: {
  display: DisplayList;
  options: PersonListOptions;
  rootPersonId?: string | null;
  strings: PersonListStrings;
}): string {
  const { display, options, rootPersonId = null, strings } = params;
  if (!display.outsideFilterSelected) return '';
  const cols = resolveVisibleColumns(options.columns);
  return renderPersonRowHtml({
    row: display.outsideFilterSelected,
    cols,
    isSelected: true,
    isRoot: display.outsideFilterSelected.id === rootPersonId,
    isOutsideFilter: true,
    rowIndex: display.matched.length + 2,
    strings,
  });
}

/** Renders the `<tbody>` HTML for either a virtualized slice or the full matched list. */
export function renderTableBodyHtml(params: {
  display: DisplayList;
  options: PersonListOptions;
  selectedPersonId: string | null;
  rootPersonId?: string | null;
  strings: PersonListStrings;
  virtualRange?: VirtualRange;
  errorMessage?: string | null;
}): string {
  const {
    display,
    options,
    selectedPersonId,
    rootPersonId = null,
    strings,
    virtualRange,
    errorMessage = null,
  } = params;
  const cols = resolveVisibleColumns(options.columns);
  const colSpan = cols.length + 1;

  if (errorMessage) {
    return `<tr><td colspan="${colSpan}" class="pl-empty-cell" role="alert">${escapeHtml(errorMessage)}</td></tr>`;
  }

  if (display.totalCount === 0) {
    return `<tr><td colspan="${colSpan}" class="pl-empty-cell">${escapeHtml(strings.noPeople)}</td></tr>`;
  }

  if (display.matched.length === 0) {
    return `<tr><td colspan="${colSpan}" class="pl-empty-cell">${escapeHtml(strings.noMatches)}</td></tr>`;
  }

  const rowsHtml: string[] = [];
  const start = virtualRange ? virtualRange.startIndex : 0;
  const end = virtualRange ? virtualRange.endIndex : display.matched.length;

  if (virtualRange && virtualRange.topSpacerPx > 0) {
    rowsHtml.push(
      `<tr class="pl-spacer" aria-hidden="true"><td colspan="${colSpan}" style="height:${virtualRange.topSpacerPx}px"></td></tr>`,
    );
  }

  for (let i = start; i < end; i++) {
    const row = display.matched[i]!;
    rowsHtml.push(
      renderPersonRowHtml({
        row,
        cols,
        isSelected: row.id === selectedPersonId,
        isRoot: row.id === rootPersonId,
        isOutsideFilter: false,
        rowIndex: i + 2,
        strings,
      }),
    );
  }

  if (virtualRange && virtualRange.bottomSpacerPx > 0) {
    rowsHtml.push(
      `<tr class="pl-spacer" aria-hidden="true"><td colspan="${colSpan}" style="height:${virtualRange.bottomSpacerPx}px"></td></tr>`,
    );
  }

  return rowsHtml.join('');
}
