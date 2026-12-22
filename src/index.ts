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
  type ExportFormat,
  type InitPayload,
  type OaksPluginCallbacks,
  type OaksPluginContext,
  type SettingsValues,
  type SimpleData,
  type ThemeMode,
} from '@oaksjs/plugin';
import {
  applyOaksTheme,
  autoMountPlugin,
  createRenderController,
  injectStyle,
  isCancelledError,
  isPartialSubgraph,
  mergeSettings,
  mergeSimpleData,
} from '@oaksjs/plugin/helpers';
import { buildDisplayListFromSorted, buildPersonRows, sortRows } from './data';
import { buildPrintHtml } from './export';
import { tr } from './i18n';
import {
  computeSelectedScrollTop,
  computeVirtualRange,
  personRowDomId,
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

/** Creates an isolated OAKS v1 callback set for `person-list-oaks`. */
export function createPersonListPluginCallbacks(): OaksPluginCallbacks<'simple'> {
  // -------------------------------------------------------------------------
  // Runtime State
  // -------------------------------------------------------------------------

  let ctxRef: OaksPluginContext<'simple'> | null = null;
  let sourceInfo: InitPayload['sourceInfo'] | null = null;
  let locale = 'en';
  let theme: ThemeMode = 'light';
  let isEagerSource = true;
  let isPartialData = false;
  let hasLoadError = false;
  let loading = false;
  let loadRevision = 0;
  let isDestroyed = false;
  let treeLabel = '';
  let rootPersonId: string | null = null;
  let selectedPersonId: string | null = null;
  let settings: SettingsValues = { ...DEFAULT_SETTINGS };
  let sortOverride: { sortBy: SortField; sortDirection: SortDirection } | null = null;
  let searchQuery = '';
  let noticeDismissed = false;
  const renderCtrl = createRenderController();
  const lookupCtrl = createRenderController();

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
  let lastTableMinWidthPx = 0;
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

  // -------------------------------------------------------------------------
  // Data Loading & Pre-Sorting
  // -------------------------------------------------------------------------

  /** Persists local UI state (active sort override and search query) via OAKS host pluginState. */
  function persistPluginState(): void {
    ctxRef?.setPluginState({
      ...(sortOverride
        ? { sortBy: sortOverride.sortBy, sortDirection: sortOverride.sortDirection }
        : {}),
      searchQuery,
    });
  }

  /** Loads all people for eager sources or a broad neighborhood for lazy online sources. */
  async function loadData(ctx: OaksPluginContext<'simple'>, focusId: string | null): Promise<void> {
    await renderCtrl.run(async (token) => {
      hasLoadError = false;
      if (isEagerSource) {
        try {
          const res = await ctx.getAll({ signal: token.signal });
          if (!token.isCurrent() || isDestroyed) return;
          if (isPartialSubgraph(res, sourceInfo)) {
            isPartialData = true;
          }
          loadedData = res.data;
          rebuildRows();
        } catch (err) {
          if (isCancelledError(err) || !token.isCurrent() || isDestroyed) return;
          hasLoadError = true;
          loadedData = { individuals: [], families: [] };
          rebuildRows();
        }
        return;
      }

      if (!focusId) {
        rebuildRows();
        return;
      }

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
      if (!token.isCurrent() || isDestroyed) return;

      const results = [anc, desc, nearby];
      const fetched: SimpleData[] = [];
      let allRejectedNonCancelled = true;
      for (const res of results) {
        if (res.status === 'fulfilled') {
          allRejectedNonCancelled = false;
          if (isPartialSubgraph(res.value, sourceInfo)) isPartialData = true;
          fetched.push(res.value.data);
        } else if (isCancelledError(res.reason)) {
          allRejectedNonCancelled = false;
        }
      }

      // Merge into live `loadedData` after awaiting so concurrent `ensurePersonLoaded()`
      // additions are never overwritten.
      for (const chunk of fetched) {
        loadedData = mergeSimpleData(loadedData, chunk);
      }
      if (allRejectedNonCancelled && loadedData.individuals.length === 0) {
        hasLoadError = true;
      }
      rebuildRows();
    });
  }

  /** Ensures a newly selected person on a lazy source is present in `loadedData`. */
  async function ensurePersonLoaded(
    ctx: OaksPluginContext<'simple'>,
    personId: string | null,
  ): Promise<void> {
    if (isDestroyed || isEagerSource || !personId) return;
    if (loadedData.individuals.some((ind) => ind.id === personId)) return;
    await lookupCtrl.run(async (token) => {
      try {
        const res = await ctx.getPeople(
          {
            ids: [personId],
            depth: 1,
            includeParents: true,
            includeSpouses: true,
            includeChildren: true,
            includeSiblings: true,
          },
          { signal: token.signal },
        );
        if (!token.isCurrent() || isDestroyed || selectedPersonId !== personId) return;
        const wasEmpty = allRows.length === 0;
        if (isPartialSubgraph(res, sourceInfo)) {
          isPartialData = true;
        }
        loadedData = mergeSimpleData(loadedData, res.data);
        rebuildRows();
        if (wasEmpty && allRows.length > 0) {
          hasLoadError = false;
          updateNotice();
        }
      } catch (err) {
        if (isCancelledError(err)) return;
        // ignore transient online lookup errors
      }
    });
  }

  /** Rebuilds `allRows` and `sortedRows` from `loadedData` for the active locale and sort order. */
  function rebuildRows(): void {
    allRows = buildPersonRows(loadedData, tr(locale), locale);
    resortRows();
  }

  /** Re-sorts `allRows` into `sortedRows` using the active sort field, direction, and locale. */
  function resortRows(): void {
    const options = resolveOptions(settings, sortOverride);
    sortedRows = sortRows(allRows, options.sortBy, options.sortDirection, locale);
  }

  // -------------------------------------------------------------------------
  // DOM Mounting & Virtualized Rendering
  // -------------------------------------------------------------------------

  /** Injects plugin CSS once and updates the active theme attribute on `<html>`. */
  function injectStyles(): void {
    if (isDestroyed) return;
    applyOaksTheme(theme);
    injectStyle(stylesCss, 'person-list-oaks-style');
  }

  /** Creates the persistent DOM skeleton and attaches delegated event handlers once. */
  function ensureDom(): void {
    if (isDestroyed || rootEl) return;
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

    tableEl = document.createElement('table');
    tableEl.className = 'pl-table';
    tableEl.tabIndex = 0;
    tableEl.setAttribute('role', 'grid');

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

    // Never change row or spacer heights inside a ResizeObserver delivery.
    // Coalesce resize and scroll into one render per frame, cancelled on teardown.
    const scheduleVirtualBody = () => {
      if (isDestroyed || scrollRafId !== null) return;
      scrollRafId = requestAnimationFrame(() => {
        scrollRafId = null;
        if (!isDestroyed) renderVirtualBody(false);
      });
    };
    tableWrapEl.addEventListener('scroll', scheduleVirtualBody, { passive: true });
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(scheduleVirtualBody);
      resizeObserver.observe(tableWrapEl);
    }

    // Search box input & clear handling (O(n) scan over pre-sorted rows + ~40 DOM nodes)
    searchInputEl.addEventListener('input', () => {
      searchQuery = searchInputEl?.value ?? '';
      // The SDK closes the port before onDestroy, so publish while connected.
      persistPluginState();
      updateFilteredList(true, 'auto');
    });

    searchInputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && searchQuery) {
        e.preventDefault();
        searchQuery = '';
        if (searchInputEl) searchInputEl.value = '';
        persistPluginState();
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
      persistPluginState();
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
      persistPluginState();
      resortRows();
      const restoreFocus = document.activeElement === btn;
      renderFull(true, 'auto');
      if (restoreFocus) tableEl?.focus({ preventScroll: true });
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
        ctxRef?.selectPerson(pid);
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
      if ((e.target as Element | null)?.closest('[data-root-person-id]')) return;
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
      const target = e.target as Element | null;
      const isInteractiveTarget = Boolean(target?.closest('button, input, a, select, textarea'));
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        moveSelectionBy(1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        moveSelectionBy(-1);
      } else if (e.key === 'Home' && !isInteractiveTarget) {
        e.preventDefault();
        selectRowByIndex(0);
      } else if (e.key === 'End' && !isInteractiveTarget) {
        e.preventDefault();
        selectRowByIndex(getOrderedVisibleRows().length - 1);
      } else if (e.key === 'PageDown' && !isInteractiveTarget) {
        e.preventDefault();
        moveSelectionBy(getPageStep());
      } else if (e.key === 'PageUp' && !isInteractiveTarget) {
        e.preventDefault();
        moveSelectionBy(-getPageStep());
      } else if (e.key === 'Enter' && selectedPersonId && !isInteractiveTarget) {
        e.preventDefault();
        ctxRef?.setRootPerson(selectedPersonId);
      } else if (e.key === '/' && searchInputEl && !target?.closest('input, textarea')) {
        e.preventDefault();
        searchInputEl.focus();
        searchInputEl.select();
      }
    });
  }

  /** Updates `aria-activedescendant` on `.pl-table` to reference the mounted selected row. */
  function syncActiveDescendant(): void {
    if (!tableEl) return;
    if (!selectedPersonId) {
      tableEl.removeAttribute('aria-activedescendant');
      return;
    }
    const inFooter = lastDisplay.outsideFilterSelected?.id === selectedPersonId;
    let inVirtualBody = false;
    if (!inFooter && lastVirtualRange) {
      for (let i = lastVirtualRange.startIndex; i < lastVirtualRange.endIndex; i++) {
        if (lastDisplay.matched[i]?.id === selectedPersonId) {
          inVirtualBody = true;
          break;
        }
      }
    }
    if (inFooter || inVirtualBody) {
      tableEl.setAttribute('aria-activedescendant', personRowDomId(selectedPersonId));
    } else {
      tableEl.removeAttribute('aria-activedescendant');
    }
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
      if (tableEl) {
        tableEl.setAttribute('aria-rowcount', String(lastDisplay.matched.length + 1));
      }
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
        syncActiveDescendant();
        return;
      }
    }
    syncActiveDescendant();
  }

  /** Clamps `scrollTop` to valid bounds and optionally scrolls the selected person into view. */
  function scrollSelectedIntoView(
    autoScroll: boolean,
    scrollBehavior: ScrollBehavior = 'auto',
  ): void {
    if (!tableWrapEl) return;
    const footerHeight = lastDisplay.outsideFilterSelected ? ROW_HEIGHT : 0;
    const visibleHeight = Math.max(
      0,
      tableWrapEl.clientHeight - (theadEl ? theadEl.offsetHeight : 0) - footerHeight,
    );
    const maxScrollTop = Math.max(0, lastDisplay.matched.length * ROW_HEIGHT - visibleHeight);
    if (tableWrapEl.scrollTop > maxScrollTop) {
      tableWrapEl.scrollTop = maxScrollTop;
    }

    if (autoScroll) {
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
        if (effectiveBehavior === 'smooth' && typeof tableWrapEl.scrollTo === 'function') {
          tableWrapEl.scrollTo({ top: targetTop, behavior: 'smooth' });
        } else {
          tableWrapEl.scrollTop = targetTop;
        }
      }
    }
  }

  /** Returns the currently navigable rows in visual order (matched rows plus optional sticky footer). */
  function getOrderedVisibleRows(): PersonRow[] {
    const ordered: PersonRow[] = [...lastDisplay.matched];
    if (lastDisplay.outsideFilterSelected) {
      ordered.push(lastDisplay.outsideFilterSelected);
    }
    return ordered;
  }

  /** Computes the number of visible rows per page for `PageUp` / `PageDown` navigation. */
  function getPageStep(): number {
    if (!tableWrapEl) return 10;
    const footerHeight = lastDisplay.outsideFilterSelected ? ROW_HEIGHT : 0;
    const visibleHeight = Math.max(
      ROW_HEIGHT,
      tableWrapEl.clientHeight - (theadEl ? theadEl.offsetHeight : 0) - footerHeight,
    );
    return Math.max(1, Math.floor(visibleHeight / ROW_HEIGHT));
  }

  /** Selects the visible row at `targetIdx` (clamped to bounds) without re-filtering. */
  function selectRowByIndex(targetIdx: number): void {
    const ordered = getOrderedVisibleRows();
    if (ordered.length === 0) return;
    const nextIdx = Math.max(0, Math.min(ordered.length - 1, targetIdx));
    const nextRow = ordered[nextIdx];
    if (!nextRow || nextRow.id === selectedPersonId) return;

    selectedPersonId = nextRow.id;
    if (lastDisplay.outsideFilterSelected && nextRow.id !== lastDisplay.outsideFilterSelected.id) {
      lastDisplay = { ...lastDisplay, outsideFilterSelected: null };
      if (tableEl) {
        tableEl.setAttribute('aria-rowcount', String(lastDisplay.matched.length + 1));
      }
    }
    ctxRef?.selectPerson(nextRow.id);
    scrollSelectedIntoView(true, 'auto');
    renderVirtualBody(true);
  }

  /** Moves the active selection up or down by `delta` among the currently visible rows without re-filtering. */
  function moveSelectionBy(delta: number): void {
    const ordered = getOrderedVisibleRows();
    if (ordered.length === 0) return;

    const currentIdx = selectedPersonId ? ordered.findIndex((r) => r.id === selectedPersonId) : -1;
    const nextIdx = currentIdx === -1 ? (delta > 0 ? 0 : ordered.length - 1) : currentIdx + delta;
    selectRowByIndex(nextIdx);
  }

  /** Computes and renders only the visible virtual slice of `tbody` (and `tfoot` when forced). */
  function renderVirtualBody(force: boolean): void {
    if (isDestroyed || !tbodyEl || !tableWrapEl) return;
    const options = resolveOptions(settings, sortOverride);
    const strings = tr(locale);

    const activeEl = document.activeElement;
    const hadFooterFocus = Boolean(force && activeEl && tfootEl?.contains(activeEl));

    if (force && tfootEl) {
      tfootEl.innerHTML = renderTableFootHtml({
        display: lastDisplay,
        options,
        rootPersonId,
        strings,
      });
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
      if (hadFooterFocus) {
        tableEl?.focus({ preventScroll: true });
      }
      return;
    }

    const hadBodyFocus = Boolean(activeEl && tbodyEl.contains(activeEl));
    lastVirtualRange = range;
    tbodyEl.innerHTML = renderTableBodyHtml({
      display: lastDisplay,
      options,
      selectedPersonId,
      rootPersonId,
      strings,
      virtualRange: range,
      errorMessage: hasLoadError ? strings.loadError : null,
    });

    if (hadBodyFocus || hadFooterFocus) {
      tableEl?.focus({ preventScroll: true });
    }
    syncActiveDescendant();
  }

  /** Re-filters pre-sorted rows, updates count/clear chrome, and paints only the visible slice. */
  function updateFilteredList(autoScroll: boolean, scrollBehavior: ScrollBehavior = 'auto'): void {
    if (isDestroyed) return;
    ensureDom();
    const strings = tr(locale);

    if (clearBtnEl) {
      clearBtnEl.classList.toggle('visible', searchQuery.length > 0);
    }

    const previous = lastDisplay;
    lastDisplay = buildDisplayListFromSorted({
      sortedRows,
      query: searchQuery,
      selectedPersonId,
    });

    if (tableEl) {
      const rowCount = lastDisplay.matched.length + 1 + (lastDisplay.outsideFilterSelected ? 1 : 0);
      tableEl.setAttribute('aria-rowcount', String(rowCount));
      tableEl.style.minWidth =
        lastDisplay.matched.length === 0 ? '100%' : `${lastTableMinWidthPx}px`;
    }

    if (countEl) {
      countEl.textContent = lastDisplay.hasFilter
        ? strings.matchCount(lastDisplay.matched.length, lastDisplay.totalCount)
        : strings.totalCount(lastDisplay.totalCount);
    }

    // Browsers clamp scrollTop against the currently mounted spacer heights.
    const extentChanged =
      previous.matched.length !== lastDisplay.matched.length ||
      Boolean(previous.outsideFilterSelected) !== Boolean(lastDisplay.outsideFilterSelected);
    if (extentChanged) renderVirtualBody(true);
    scrollSelectedIntoView(autoScroll, scrollBehavior);
    renderVirtualBody(!extentChanged);
  }

  function updateNotice(): void {
    const strings = tr(locale);
    if (noticeEl) {
      const showNotice = isPartialData && allRows.length > 0 && !noticeDismissed;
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
  }

  /** Updates header, columns, localized chrome, and virtualized body. */
  function renderFull(autoScroll: boolean, scrollBehavior: ScrollBehavior = 'auto'): void {
    if (isDestroyed) return;
    ensureDom();
    injectStyles();

    const strings = tr(locale);
    const options = resolveOptions(settings, sortOverride);

    if (rootEl) {
      rootEl.dataset.colorBySex = String(options.colorBySex);
    }
    if (tableEl) {
      tableEl.setAttribute('aria-label', strings.title);
    }
    if (searchInputEl) {
      searchInputEl.placeholder = strings.searchPlaceholder;
      searchInputEl.setAttribute('aria-label', strings.searchAriaLabel);
      if (searchInputEl.value !== searchQuery) {
        searchInputEl.value = searchQuery;
      }
    }
    if (clearBtnEl) {
      clearBtnEl.title = strings.clearSearch;
      clearBtnEl.setAttribute('aria-label', strings.clearSearch);
    }
    updateNotice();
    if (colGroupEl && tableEl) {
      const { colGroupHtml, minWidthPx } = renderColGroupHtml(options.columns);
      colGroupEl.innerHTML = colGroupHtml;
      lastTableMinWidthPx = minWidthPx;
      tableEl.style.minWidth = `${minWidthPx}px`;
    }
    if (theadEl) {
      theadEl.innerHTML = renderTableHeadHtml(options, strings);
    }

    updateFilteredList(autoScroll, scrollBehavior);
  }

  // -------------------------------------------------------------------------
  function startList(
    ctx: OaksPluginContext<'simple'>,
    focus: string | null,
    behavior: ScrollBehavior,
  ) {
    const revision = ++loadRevision;
    loading = true;
    injectStyles();
    ensureDom();
    tableEl?.setAttribute('aria-busy', 'true');
    if (countEl) countEl.textContent = tr(locale).loading;
    void loadData(ctx, focus)
      .then(() => {
        if (revision !== loadRevision || isDestroyed) return;
        renderFull(true, behavior);
      })
      .catch(() => {
        if (revision !== loadRevision || isDestroyed) return;
        hasLoadError = true;
        if (countEl) countEl.textContent = tr(locale).loadError;
      })
      .finally(() => {
        if (revision !== loadRevision || isDestroyed) return;
        loading = false;
        tableEl?.setAttribute('aria-busy', 'false');
      });
  }

  // OAKS v1 Plugin Lifecycle
  // -------------------------------------------------------------------------

  return {
    async onInit(init: InitPayload, ctx) {
      isDestroyed = false;
      ctxRef = ctx;
      sourceInfo = init.sourceInfo ?? null;
      locale = init.locale;
      theme = init.theme;
      isEagerSource = Boolean(init.sourceInfo?.isEager ?? true);
      isPartialData = !isEagerSource;
      hasLoadError = false;
      treeLabel = init.sourceInfo?.label ?? '';
      rootPersonId = init.rootPersonId;
      selectedPersonId = init.selectedPersonId ?? init.rootPersonId;
      settings = mergeSettings(DEFAULT_SETTINGS, init.settings);
      noticeDismissed = false;
      const saved = init.pluginState as
        { sortBy?: unknown; sortDirection?: unknown; searchQuery?: unknown } | undefined;
      sortOverride =
        saved && (saved.sortBy !== undefined || saved.sortDirection !== undefined)
          ? {
              sortBy: parseSortField(saved.sortBy),
              sortDirection: parseSortDirection(saved.sortDirection),
            }
          : null;
      searchQuery = typeof saved?.searchQuery === 'string' ? saved.searchQuery : '';

      startList(ctx, selectedPersonId ?? rootPersonId, 'auto');

      return {
        settingsSchema: buildSettingsSchema(locale),
        supportedExports: ['print-html'] satisfies ExportFormat[],
      };
    },

    async onRootPersonChange(personId, ctx) {
      if (isDestroyed) return;
      rootPersonId = personId;
      if (!selectedPersonId) {
        selectedPersonId = personId;
      }
      if (!isEagerSource) {
        startList(ctx, personId, 'smooth');
      } else {
        updateFilteredList(true, 'smooth');
      }
    },

    async onSelectedPersonChange(personId, ctx) {
      if (isDestroyed) return;
      const unchanged = personId === selectedPersonId;
      selectedPersonId = personId;
      if (!isEagerSource) {
        lookupCtrl.cancel();
        void ensurePersonLoaded(ctx, personId)
          .then(() => {
            if (!isDestroyed && selectedPersonId === personId) updateFilteredList(true, 'smooth');
          })
          .catch(() => {
            if (!isDestroyed && selectedPersonId === personId) {
              isPartialData = true;
              updateNotice();
            }
          });
        return;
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
      if (isDestroyed) return;
      settings = mergeSettings(DEFAULT_SETTINGS, next);
      renderFull(true, 'auto');
    },

    onLocaleChange(nextLocale, ctx) {
      if (isDestroyed) return;
      locale = nextLocale;
      ctx.setSettingsSchema(buildSettingsSchema(locale));
      rebuildRows();
      renderFull(false);
    },

    onThemeChange(nextTheme) {
      if (isDestroyed) return;
      theme = nextTheme;
      injectStyles();
    },

    async onExport(format) {
      if (format !== 'print-html') {
        throw new Error(`Unsupported export format: ${format}`);
      }
      const options = resolveOptions(settings, sortOverride);
      if (loading) throw new Error(tr(locale).loading);
      if (hasLoadError) throw new Error(tr(locale).loadError);
      const html = buildPrintHtml({
        partial: isPartialData,
        display: lastDisplay,
        options,
        strings: tr(locale),
        locale,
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
      isDestroyed = true;
      ++loadRevision;
      loading = false;
      renderCtrl.cancel();
      lookupCtrl.cancel();
      if (scrollRafId !== null) {
        cancelAnimationFrame(scrollRafId);
        scrollRafId = null;
      }
      resizeObserver?.disconnect();
      resizeObserver = null;
      const appEl = document.getElementById('app');
      if (appEl) {
        appEl.replaceChildren();
      } else {
        rootEl?.remove();
      }
      document.getElementById('person-list-oaks-style')?.remove();
      rootEl = null;
      searchInputEl = null;
      clearBtnEl = null;
      countEl = null;
      noticeEl = null;
      tableWrapEl = null;
      tableEl = null;
      colGroupEl = null;
      theadEl = null;
      tbodyEl = null;
      tfootEl = null;
      ctxRef = null;
      sourceInfo = null;
      hasLoadError = false;
      loadedData = { individuals: [], families: [] };
      allRows = [];
      sortedRows = [];
      lastDisplay = {
        matched: [],
        outsideFilterSelected: null,
        totalCount: 0,
        hasFilter: false,
      };
      lastVirtualRange = null;
      lastTableMinWidthPx = 0;
    },
  };
}

autoMountPlugin<'simple'>(createPersonListPluginCallbacks);
