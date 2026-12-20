/**
 * Entry point for the `person-list-oaks` OAKS v1 visualization plugin.
 *
 * Renders a virtualized, searchable, sortable person directory with unified
 * name/date/place filtering, configurable columns, optional sex color-coding,
 * automatic scrolling to the selected person, and pinned visibility for a
 * selected person outside the active filter.
 */

/// <reference types="@oaksjs/plugin/assets" />

import {
  createPlugin,
  type ExportFormat,
  type InitPayload,
  type OaksPluginContext,
  type SettingsValues,
  type SimpleData,
  type ThemeMode,
} from '@oaksjs/plugin';
import { createRenderController } from '@oaksjs/plugin/helpers';
import { buildDisplayListFromSorted, buildPersonRows, mergeSimpleData, sortRows } from './data';
import { buildPrintHtml } from './export';
import { tr } from './i18n';
import {
  computeSelectedScrollTop,
  computeVirtualRange,
  renderColGroupHtml,
  renderTableBodyHtml,
  renderTableFootHtml,
  renderTableHeadHtml,
  resolveScrollBehavior,
  ROW_HEIGHT,
  type VirtualRange,
} from './render';
import {
  buildSettingsSchema,
  DEFAULT_SETTINGS,
  parseSortDirection,
  parseSortField,
  resolveOptions,
} from './schema';
import stylesCss from './styles.css';
import type { DisplayList, PersonRow, SortDirection, SortField } from './types';

// ---------------------------------------------------------------------------
// Runtime State
// ---------------------------------------------------------------------------

let ctxRef: OaksPluginContext<'simple'> | null = null;
let locale = 'en';
let theme: ThemeMode = 'light';
let isEagerSource = true;
let treeLabel = '';
let rootPersonId: string | null = null;
let selectedPersonId: string | null = null;
let settings: SettingsValues = { ...DEFAULT_SETTINGS };
let sortOverride: { sortBy: SortField; sortDirection: SortDirection } | null = null;
let searchQuery = '';
let noticeDismissed = false;
const renderCtrl = createRenderController();

let loadedData: SimpleData = { individuals: [], families: [] };
let allRows: PersonRow[] = [];
/** Cached pre-sorted rows so search keystrokes never re-run `Intl.Collator` sorting. */
let sortedRows: PersonRow[] = [];
let lastDisplay: DisplayList = {
  matched: [],
  outsideFilterSelected: null,
  totalCount: 0,
  hasFilter: false,
};
let lastVirtualRange: VirtualRange | null = null;
let scrollRafId: number | null = null;

// Persistent DOM references (search input stays mounted across re-renders)
let rootEl: HTMLDivElement | null = null;
let searchInputEl: HTMLInputElement | null = null;
let clearBtnEl: HTMLButtonElement | null = null;
let countEl: HTMLSpanElement | null = null;
let noticeEl: HTMLDivElement | null = null;
let tableWrapEl: HTMLDivElement | null = null;
let tableEl: HTMLTableElement | null = null;
let colGroupEl: HTMLTableColElement | null = null;
let theadEl: HTMLTableSectionElement | null = null;
let tbodyEl: HTMLTableSectionElement | null = null;
let tfootEl: HTMLTableSectionElement | null = null;
let resizeObserver: ResizeObserver | null = null;

// ---------------------------------------------------------------------------
// Data Loading & Pre-Sorting
// ---------------------------------------------------------------------------

/** Loads all people for eager sources or a broad neighborhood for lazy online sources. */
async function loadData(ctx: OaksPluginContext<'simple'>, focusId: string | null): Promise<void> {
  await renderCtrl.run(async (token) => {
    if (isEagerSource) {
      const res = await ctx.getAll({ signal: token.signal });
      if (!token.isCurrent()) return;
      loadedData = res.data;
      rebuildRows();
      return;
    }

    if (!focusId) {
      loadedData = { individuals: [], families: [] };
      rebuildRows();
      return;
    }

    const datasets: SimpleData[] = [loadedData];
    const [anc, desc, nearby] = await Promise.allSettled([
      ctx.getAncestors({ personId: focusId, generations: 4 }, { signal: token.signal }),
      ctx.getDescendants({ personId: focusId, generations: 3 }, { signal: token.signal }),
      ctx.getPeople(
        {
          ids: [focusId],
          depth: 2,
          includeParents: true,
          includeSpouses: true,
          includeChildren: true,
          includeSiblings: true,
        },
        { signal: token.signal },
      ),
    ]);
    if (!token.isCurrent()) return;

    if (anc.status === 'fulfilled') datasets.push(anc.value.data);
    if (desc.status === 'fulfilled') datasets.push(desc.value.data);
    if (nearby.status === 'fulfilled') datasets.push(nearby.value.data);

    loadedData = mergeSimpleData(...datasets);
    rebuildRows();
  });
}

/** Ensures a newly selected person on a lazy source is present in `loadedData`. */
async function ensurePersonLoaded(
  ctx: OaksPluginContext<'simple'>,
  personId: string | null,
): Promise<void> {
  if (isEagerSource || !personId) return;
  if (loadedData.individuals.some((ind) => ind.id === personId)) return;
  try {
    const res = await ctx.getPeople({
      ids: [personId],
      depth: 1,
      includeParents: true,
      includeSpouses: true,
      includeChildren: true,
      includeSiblings: true,
    });
    loadedData = mergeSimpleData(loadedData, res.data);
    rebuildRows();
  } catch {
    // ignore transient online lookup errors
  }
}

/** Rebuilds `allRows` and `sortedRows` from `loadedData` for the active locale and sort order. */
function rebuildRows(): void {
  allRows = buildPersonRows(loadedData, tr(locale));
  resortRows();
}

/** Re-sorts `allRows` into `sortedRows` using the active sort field, direction, and locale. */
function resortRows(): void {
  const options = resolveOptions(settings, sortOverride);
  sortedRows = sortRows(allRows, options.sortBy, options.sortDirection, locale);
}

// ---------------------------------------------------------------------------
// DOM Mounting & Virtualized Rendering
// ---------------------------------------------------------------------------

/** Injects plugin CSS once and updates the active theme attribute on `<html>`. */
function injectStyles(): void {
  const mode: ThemeMode = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
  let styleEl = document.getElementById('person-list-oaks-style') as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'person-list-oaks-style';
    styleEl.textContent = stylesCss;
    document.head.appendChild(styleEl);
  }
}

/** Creates the persistent DOM skeleton and attaches delegated event handlers once. */
function ensureDom(): void {
  if (rootEl) return;
  const mountEl = document.getElementById('app') ?? document.body;

  rootEl = document.createElement('div');
  rootEl.className = 'pl-root';

  const searchBar = document.createElement('div');
  searchBar.className = 'pl-search-bar';

  const searchField = document.createElement('div');
  searchField.className = 'pl-search-field';
  searchField.innerHTML =
    '<svg class="pl-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>' +
    '</svg>';

  searchInputEl = document.createElement('input');
  searchInputEl.type = 'text';
  searchInputEl.className = 'pl-search-input';
  searchInputEl.autocomplete = 'off';
  searchInputEl.spellcheck = false;

  clearBtnEl = document.createElement('button');
  clearBtnEl.type = 'button';
  clearBtnEl.className = 'pl-search-clear';
  clearBtnEl.textContent = '×';

  searchField.appendChild(searchInputEl);
  searchField.appendChild(clearBtnEl);

  countEl = document.createElement('span');
  countEl.className = 'pl-count';

  searchBar.appendChild(searchField);
  searchBar.appendChild(countEl);

  noticeEl = document.createElement('div');
  noticeEl.className = 'pl-notice';
  noticeEl.setAttribute('role', 'status');

  tableWrapEl = document.createElement('div');
  tableWrapEl.className = 'pl-table-wrap';
  tableWrapEl.tabIndex = 0;

  tableEl = document.createElement('table');
  tableEl.className = 'pl-table';

  colGroupEl = document.createElement('colgroup') as HTMLTableColElement;
  theadEl = document.createElement('thead');
  tbodyEl = document.createElement('tbody');
  tfootEl = document.createElement('tfoot');
  tableEl.appendChild(colGroupEl);
  tableEl.appendChild(theadEl);
  tableEl.appendChild(tbodyEl);
  tableEl.appendChild(tfootEl);
  tableWrapEl.appendChild(tableEl);

  rootEl.appendChild(searchBar);
  rootEl.appendChild(noticeEl);
  rootEl.appendChild(tableWrapEl);
  mountEl.replaceChildren(rootEl);

  // Virtual scroll listener (throttled to animation frames)
  tableWrapEl.addEventListener(
    'scroll',
    () => {
      if (scrollRafId !== null) return;
      scrollRafId = requestAnimationFrame(() => {
        scrollRafId = null;
        renderVirtualBody(false);
      });
    },
    { passive: true },
  );

  resizeObserver = new ResizeObserver(() => {
    renderVirtualBody(false);
  });
  resizeObserver.observe(tableWrapEl);

  // Search box input & clear handling (O(n) scan over pre-sorted rows + ~40 DOM nodes)
  searchInputEl.addEventListener('input', () => {
    searchQuery = searchInputEl?.value ?? '';
    updateFilteredList(true, 'auto');
  });

  searchInputEl.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchQuery) {
      e.preventDefault();
      searchQuery = '';
      if (searchInputEl) searchInputEl.value = '';
      updateFilteredList(true, 'auto');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveSelectionBy(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveSelectionBy(-1);
    } else if (e.key === 'Enter' && selectedPersonId) {
      e.preventDefault();
      ctxRef?.setRootPerson(selectedPersonId);
    }
  });

  clearBtnEl.addEventListener('click', () => {
    searchQuery = '';
    if (searchInputEl) {
      searchInputEl.value = '';
      searchInputEl.focus();
    }
    updateFilteredList(true, 'auto');
  });

  // Sort header clicks
  theadEl.addEventListener('click', (e) => {
    const btn = (e.target as Element | null)?.closest<HTMLButtonElement>('[data-sort-field]');
    if (!btn) return;
    const field = parseSortField(btn.dataset.sortField);
    const current = resolveOptions(settings, sortOverride);
    const nextDir: SortDirection =
      current.sortBy === field && current.sortDirection === 'asc' ? 'desc' : 'asc';
    sortOverride = { sortBy: field, sortDirection: nextDir };
    ctxRef?.setPluginState(sortOverride);
    resortRows();
    renderFull(true, 'auto');
  });

  // Row selection & root action clicks (delegated on both tbody and sticky tfoot)
  const onRowSectionClick = (e: MouseEvent) => {
    const rootBtn = (e.target as Element | null)?.closest<HTMLButtonElement>(
      '[data-root-person-id]',
    );
    if (rootBtn?.dataset.rootPersonId) {
      e.stopPropagation();
      const pid = rootBtn.dataset.rootPersonId;
      selectRowInPlace(pid);
      ctxRef?.setRootPerson(pid);
      return;
    }

    const row = (e.target as Element | null)?.closest<HTMLTableRowElement>('tr[data-person-id]');
    const pid = row?.dataset.personId;
    if (!pid) return;
    selectRowInPlace(pid);
    ctxRef?.selectPerson(pid);
  };

  const onRowSectionDblClick = (e: MouseEvent) => {
    const row = (e.target as Element | null)?.closest<HTMLTableRowElement>('tr[data-person-id]');
    const pid = row?.dataset.personId;
    if (!pid) return;
    window.getSelection()?.removeAllRanges();
    selectRowInPlace(pid);
    ctxRef?.setRootPerson(pid);
  };

  tbodyEl.addEventListener('click', onRowSectionClick);
  tbodyEl.addEventListener('dblclick', onRowSectionDblClick);
  tfootEl.addEventListener('click', onRowSectionClick);
  tfootEl.addEventListener('dblclick', onRowSectionDblClick);

  // Keyboard navigation when table area is focused
  tableWrapEl.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      moveSelectionBy(1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      moveSelectionBy(-1);
    } else if (e.key === 'Enter' && selectedPersonId) {
      e.preventDefault();
      ctxRef?.setRootPerson(selectedPersonId);
    } else if (e.key === '/' && searchInputEl) {
      e.preventDefault();
      searchInputEl.focus();
      searchInputEl.select();
    }
  });
}

/**
 * Updates selection classes in place on existing `<tr>` DOM nodes so native
 * `dblclick` is never broken by `tbody.innerHTML` replacement between clicks.
 */
function selectRowInPlace(pid: string): void {
  selectedPersonId = pid;
  if (!tbodyEl) return;

  const clickedIsOutside = lastDisplay.outsideFilterSelected?.id === pid;
  if (!clickedIsOutside && lastDisplay.outsideFilterSelected) {
    lastDisplay = { ...lastDisplay, outsideFilterSelected: null };
    if (tfootEl) tfootEl.innerHTML = '';
  }

  for (const prev of tbodyEl.querySelectorAll<HTMLTableRowElement>('tr.pl-selected')) {
    if (prev.dataset.personId !== pid) {
      prev.classList.remove('pl-selected');
      prev.removeAttribute('aria-selected');
    }
  }

  for (const row of tbodyEl.querySelectorAll<HTMLTableRowElement>('tr[data-person-id]')) {
    if (row.dataset.personId === pid) {
      row.classList.add('pl-selected');
      row.setAttribute('aria-selected', 'true');
      return;
    }
  }
}

/** Moves the active selection up or down by `delta` among the currently visible rows. */
function moveSelectionBy(delta: number): void {
  const ordered: PersonRow[] = [];
  if (lastDisplay.outsideFilterSelected) {
    ordered.push(lastDisplay.outsideFilterSelected);
  }
  ordered.push(...lastDisplay.matched);
  if (ordered.length === 0) return;

  const currentIdx = selectedPersonId ? ordered.findIndex((r) => r.id === selectedPersonId) : -1;
  const nextIdx =
    currentIdx === -1
      ? delta > 0
        ? 0
        : ordered.length - 1
      : Math.max(0, Math.min(ordered.length - 1, currentIdx + delta));
  const nextRow = ordered[nextIdx];
  if (!nextRow || nextRow.id === selectedPersonId) return;

  selectedPersonId = nextRow.id;
  ctxRef?.selectPerson(nextRow.id);
  updateFilteredList(true, 'auto');
}

/** Computes and renders only the visible virtual slice of `tbody` (and `tfoot` when forced). */
function renderVirtualBody(force: boolean): void {
  if (!tbodyEl || !tableWrapEl) return;
  const options = resolveOptions(settings, sortOverride);
  const strings = tr(locale);

  if (force && tfootEl) {
    tfootEl.innerHTML = renderTableFootHtml({ display: lastDisplay, options, strings });
  }

  const range = computeVirtualRange({
    totalRows: lastDisplay.matched.length,
    scrollTop: tableWrapEl.scrollTop,
    viewportHeight: tableWrapEl.clientHeight,
    headerHeight: theadEl ? theadEl.offsetHeight : 0,
    footerHeight: tfootEl ? tfootEl.offsetHeight : 0,
  });

  if (
    !force &&
    lastVirtualRange &&
    lastVirtualRange.startIndex === range.startIndex &&
    lastVirtualRange.endIndex === range.endIndex &&
    lastVirtualRange.topSpacerPx === range.topSpacerPx &&
    lastVirtualRange.bottomSpacerPx === range.bottomSpacerPx
  ) {
    return;
  }

  lastVirtualRange = range;
  tbodyEl.innerHTML = renderTableBodyHtml({
    display: lastDisplay,
    options,
    selectedPersonId,
    strings,
    virtualRange: range,
  });
}

/** Re-filters pre-sorted rows, updates count/clear chrome, and paints only the visible slice. */
function updateFilteredList(autoScroll: boolean, scrollBehavior: ScrollBehavior = 'auto'): void {
  ensureDom();
  const strings = tr(locale);

  if (clearBtnEl) {
    clearBtnEl.classList.toggle('visible', searchQuery.length > 0);
  }

  lastDisplay = buildDisplayListFromSorted({
    sortedRows,
    query: searchQuery,
    selectedPersonId,
  });

  if (countEl) {
    countEl.textContent = lastDisplay.hasFilter
      ? strings.matchCount(lastDisplay.matched.length, lastDisplay.totalCount)
      : strings.totalCount(lastDisplay.totalCount);
  }

  const footerHeight = lastDisplay.outsideFilterSelected ? ROW_HEIGHT : 0;

  let maxScrollTop = 0;
  if (tableWrapEl) {
    const visibleHeight = Math.max(
      0,
      tableWrapEl.clientHeight - (theadEl ? theadEl.offsetHeight : 0) - footerHeight,
    );
    maxScrollTop = Math.max(0, lastDisplay.matched.length * ROW_HEIGHT - visibleHeight);
    if (tableWrapEl.scrollTop > maxScrollTop) {
      tableWrapEl.scrollTop = maxScrollTop;
    }
  }

  if (autoScroll && tableWrapEl) {
    const rawTargetTop = computeSelectedScrollTop({
      display: lastDisplay,
      selectedPersonId,
      currentScrollTop: tableWrapEl.scrollTop,
      viewportHeight: tableWrapEl.clientHeight,
      headerHeight: theadEl ? theadEl.offsetHeight : 0,
      footerHeight,
    });
    if (rawTargetTop !== null) {
      const targetTop = Math.min(rawTargetTop, maxScrollTop);
      const effectiveBehavior = resolveScrollBehavior(
        tableWrapEl.scrollTop,
        targetTop,
        scrollBehavior,
      );
      if (effectiveBehavior === 'smooth') {
        tableWrapEl.scrollTo({ top: targetTop, behavior: 'smooth' });
      } else {
        tableWrapEl.scrollTop = targetTop;
      }
    }
  }

  renderVirtualBody(true);
}

/** Updates header, columns, localized chrome, and virtualized body. */
function renderFull(autoScroll: boolean, scrollBehavior: ScrollBehavior = 'auto'): void {
  ensureDom();
  injectStyles();

  const strings = tr(locale);
  const options = resolveOptions(settings, sortOverride);

  if (rootEl) {
    rootEl.dataset.colorBySex = String(options.colorBySex);
  }
  if (searchInputEl) {
    searchInputEl.placeholder = strings.searchPlaceholder;
    searchInputEl.setAttribute('aria-label', strings.searchAriaLabel);
  }
  if (clearBtnEl) {
    clearBtnEl.title = strings.clearSearch;
    clearBtnEl.setAttribute('aria-label', strings.clearSearch);
  }
  if (noticeEl) {
    const showNotice = !isEagerSource && allRows.length > 0 && !noticeDismissed;
    noticeEl.classList.toggle('visible', showNotice);
    if (showNotice) {
      noticeEl.replaceChildren();
      const textEl = document.createElement('span');
      textEl.textContent = strings.partialNotice;
      const closeBtn = document.createElement('button');
      closeBtn.type = 'button';
      closeBtn.className = 'pl-notice-close';
      closeBtn.textContent = '×';
      closeBtn.title = strings.dismissNotice;
      closeBtn.setAttribute('aria-label', strings.dismissNotice);
      closeBtn.addEventListener('click', () => {
        noticeDismissed = true;
        noticeEl?.classList.remove('visible');
      });
      noticeEl.append(textEl, closeBtn);
    } else {
      noticeEl.replaceChildren();
    }
  }
  if (colGroupEl && tableEl) {
    const { colGroupHtml, minWidthPx } = renderColGroupHtml(options.columns);
    colGroupEl.innerHTML = colGroupHtml;
    tableEl.style.minWidth = `${minWidthPx}px`;
  }
  if (theadEl) {
    theadEl.innerHTML = renderTableHeadHtml(options, strings);
  }

  updateFilteredList(autoScroll, scrollBehavior);
}

// ---------------------------------------------------------------------------
// OAKS v1 Plugin Lifecycle
// ---------------------------------------------------------------------------

createPlugin<'simple'>({
  async onInit(init: InitPayload, ctx) {
    ctxRef = ctx;
    locale = init.locale;
    theme = init.theme;
    isEagerSource = Boolean(init.sourceInfo?.isEager ?? true);
    treeLabel = init.sourceInfo?.label ?? '';
    rootPersonId = init.rootPersonId;
    selectedPersonId = init.selectedPersonId ?? init.rootPersonId;
    settings = { ...DEFAULT_SETTINGS, ...init.settings };
    noticeDismissed = false;
    const saved = init.pluginState as { sortBy?: unknown; sortDirection?: unknown } | undefined;
    sortOverride =
      saved && (saved.sortBy !== undefined || saved.sortDirection !== undefined)
        ? {
            sortBy: parseSortField(saved.sortBy),
            sortDirection: parseSortDirection(saved.sortDirection),
          }
        : null;

    await loadData(ctx, selectedPersonId ?? rootPersonId);
    renderFull(true, 'auto');

    return {
      settingsSchema: buildSettingsSchema(locale),
      supportedExports: ['print-html'] satisfies ExportFormat[],
    };
  },

  async onRootPersonChange(personId, ctx) {
    rootPersonId = personId;
    if (!selectedPersonId) {
      selectedPersonId = personId;
    }
    if (!isEagerSource) {
      await loadData(ctx, personId);
      renderFull(true, 'smooth');
    } else {
      updateFilteredList(true, 'smooth');
    }
  },

  async onSelectedPersonChange(personId, ctx) {
    const unchanged = personId === selectedPersonId;
    selectedPersonId = personId;
    if (!isEagerSource) {
      await ensurePersonLoaded(ctx, personId);
    }
    if (
      unchanged &&
      (tbodyEl?.querySelector('tr.pl-selected') || tfootEl?.querySelector('tr.pl-selected'))
    ) {
      return;
    }
    updateFilteredList(true, 'smooth');
  },

  onSettingsChange(next) {
    const prevSortBy = parseSortField(settings.sortBy);
    const prevSortDir = parseSortDirection(settings.sortDirection);
    settings = { ...settings, ...next };
    const nextSortBy = parseSortField(settings.sortBy);
    const nextSortDir = parseSortDirection(settings.sortDirection);
    if (nextSortBy !== prevSortBy || nextSortDir !== prevSortDir) {
      sortOverride = null;
      resortRows();
    }
    renderFull(true, 'auto');
  },

  onLocaleChange(nextLocale, ctx) {
    locale = nextLocale;
    ctx.setSettingsSchema(buildSettingsSchema(locale));
    rebuildRows();
    renderFull(false);
  },

  onThemeChange(nextTheme) {
    theme = nextTheme;
    injectStyles();
  },

  async onExport(format) {
    if (format !== 'print-html') {
      throw new Error(`Unsupported export format: ${format}`);
    }
    const options = resolveOptions(settings, sortOverride);
    const html = buildPrintHtml({
      display: lastDisplay,
      options,
      strings: tr(locale),
      treeLabel,
      query: searchQuery,
    });
    return {
      mimeType: 'text/html',
      data: html,
      filename: 'person-list.html',
    };
  },

  onDestroy() {
    renderCtrl.cancel();
    if (scrollRafId !== null) {
      cancelAnimationFrame(scrollRafId);
      scrollRafId = null;
    }
    resizeObserver?.disconnect();
    resizeObserver = null;
    rootEl = null;
    ctxRef = null;
  },
});
