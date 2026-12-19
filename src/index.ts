/**
 * Entry point for the `person-list-oaks` OAKS v1 visualization plugin.
 *
 * Loads people from the active OAKS data source (`getAll` for eager sources,
 * progressive `getPeople` merging for lazy online sources), provides unified
 * name/date/place filtering, sorting, configurable columns and sex color-coding,
 * auto-scrolling to the selected person, and printable HTML export.
 */

import {
  createPlugin,
  type ExportFormat,
  type InitPayload,
  type OaksPluginContext,
  type SettingsValues,
  type SimpleIndividual,
  type ThemeMode,
} from '@oaksjs/plugin';
import {
  buildSettingsSchema,
  DEFAULT_SETTINGS,
  type SortDirection,
  type SortField,
} from './i18n.js';
import { buildPersonRows, computeListView, type PersonRow } from './model.js';
import { PersonListView, renderPrintHtml, type ViewRenderState } from './view.js';

// ---------------------------------------------------------------------------
// Plugin Runtime State
// ---------------------------------------------------------------------------

let ctxRef: OaksPluginContext<'simple'> | null = null;
let view: PersonListView | null = null;

let locale = 'en';
let theme: ThemeMode = 'light';
let rootPersonId: string | null = null;
let selectedPersonId: string | null = null;
let settings: SettingsValues = { ...DEFAULT_SETTINGS };
let query = '';
let sortBy: SortField = 'lastName';
let sortDirection: SortDirection = 'asc';
let isCompleteDataset = true;
let noticeDismissed = false;

const individualsById = new Map<string, SimpleIndividual>();
let allRows: PersonRow[] = [];

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function isValidSortField(val: unknown): val is SortField {
  return val === 'lastName' || val === 'firstName' || val === 'birthDate';
}

function isValidSortDirection(val: unknown): val is SortDirection {
  return val === 'asc' || val === 'desc';
}

function rebuildRows() {
  allRows = buildPersonRows(Array.from(individualsById.values()), locale);
}

function mergeIndividuals(list: SimpleIndividual[]): boolean {
  let changed = false;
  for (const ind of list) {
    if (!individualsById.has(ind.id)) {
      individualsById.set(ind.id, ind);
      changed = true;
    } else {
      individualsById.set(ind.id, ind);
    }
  }
  if (changed || allRows.length !== individualsById.size) {
    rebuildRows();
  }
  return changed;
}

function buildRenderState(): ViewRenderState {
  const list = computeListView(allRows, {
    query,
    sortBy,
    sortDirection,
    locale,
    selectedPersonId,
  });
  return {
    list,
    query,
    sortBy,
    sortDirection,
    rootPersonId,
    selectedPersonId,
    locale,
    theme,
    settings,
    showPartialNotice: !isCompleteDataset && !noticeDismissed,
  };
}

function renderView(options?: { autoScroll?: boolean }) {
  if (!view) return;
  view.render(buildRenderState(), options);
}

function persistState() {
  ctxRef?.setPluginState({
    query,
    sortBy,
    sortDirection,
  });
}

/** Loads all people for eager sources, or falls back to neighborhood loading for lazy sources. */
async function loadInitialData(ctx: OaksPluginContext<'simple'>) {
  individualsById.clear();
  if (ctx.init.sourceInfo.isEager) {
    const res = await ctx.getAll();
    isCompleteDataset = res.complete;
    mergeIndividuals(res.data.individuals);
    return;
  }

  // Lazy online source (e.g. WikiTree): try getAll first, then expand around root/selected.
  try {
    const res = await ctx.getAll();
    isCompleteDataset = res.complete;
    mergeIndividuals(res.data.individuals);
  } catch {
    isCompleteDataset = false;
  }

  const seedIds = [selectedPersonId, rootPersonId].filter((id): id is string => Boolean(id));
  if (seedIds.length > 0) {
    await expandNeighborhood(ctx, seedIds);
  }
}

/** Expands the loaded person set around given IDs when working with a lazy data source. */
async function expandNeighborhood(ctx: OaksPluginContext<'simple'>, ids: string[]) {
  if (ids.length === 0) return;
  try {
    const res = await ctx.getPeople({
      ids,
      depth: 2,
      includeParents: true,
      includeSpouses: true,
      includeChildren: true,
      includeSiblings: true,
    });
    if (res.complete) isCompleteDataset = true;
    mergeIndividuals(res.data.individuals);
  } catch {
    // Ignore transient errors on lazy sources; keep already loaded rows.
  }
}

// ---------------------------------------------------------------------------
// OAKS v1 Plugin Lifecycle Registration
// ---------------------------------------------------------------------------

createPlugin<'simple'>({
  async onInit(init: InitPayload, ctx) {
    ctxRef = ctx;
    locale = init.locale;
    theme = init.theme;
    rootPersonId = init.rootPersonId;
    selectedPersonId = init.selectedPersonId ?? init.rootPersonId;
    settings = { ...DEFAULT_SETTINGS, ...init.settings };

    // Apply sort defaults from settings, then restore persisted pluginState if present.
    if (isValidSortField(settings.sortBy)) sortBy = settings.sortBy;
    if (isValidSortDirection(settings.sortDirection)) sortDirection = settings.sortDirection;

    if (init.pluginState && typeof init.pluginState === 'object') {
      const ps = init.pluginState as Record<string, unknown>;
      if (typeof ps.query === 'string') query = ps.query;
      if (isValidSortField(ps.sortBy)) sortBy = ps.sortBy;
      if (isValidSortDirection(ps.sortDirection)) sortDirection = ps.sortDirection;
    }

    const app = document.getElementById('app');
    if (app) {
      view = new PersonListView(app, {
        onQueryChange(nextQuery) {
          query = nextQuery;
          persistState();
          renderView({ autoScroll: false });
        },
        onSortChange(nextSortBy, nextSortDirection) {
          sortBy = nextSortBy;
          sortDirection = nextSortDirection;
          persistState();
          renderView({ autoScroll: false });
        },
        onSelectPerson(personId) {
          selectedPersonId = personId;
          ctxRef?.selectPerson(personId);
          renderView({ autoScroll: false });
        },
        onSetRootPerson(personId) {
          selectedPersonId = personId;
          rootPersonId = personId;
          ctxRef?.selectPerson(personId);
          ctxRef?.setRootPerson(personId);
          renderView({ autoScroll: false });
        },
        onDismissNotice() {
          noticeDismissed = true;
          renderView({ autoScroll: false });
        },
      });
    }

    await loadInitialData(ctx);
    renderView({ autoScroll: true });

    return {
      settingsSchema: buildSettingsSchema(locale),
      supportedExports: ['print-html'] satisfies ExportFormat[],
    };
  },

  async onRootPersonChange(personId, ctx) {
    rootPersonId = personId;
    if (!selectedPersonId) selectedPersonId = personId;
    if (!isCompleteDataset && personId && !individualsById.has(personId)) {
      await expandNeighborhood(ctx, [personId]);
    }
    renderView({ autoScroll: false });
  },

  async onSelectedPersonChange(personId, ctx) {
    selectedPersonId = personId;
    if (!isCompleteDataset && personId && !individualsById.has(personId)) {
      await expandNeighborhood(ctx, [personId]);
    }
    renderView({ autoScroll: true });
  },

  onSettingsChange(next) {
    settings = { ...settings, ...next };
    renderView({ autoScroll: false });
  },

  onLocaleChange(nextLocale, ctx) {
    locale = nextLocale;
    rebuildRows();
    ctx.setSettingsSchema(buildSettingsSchema(locale));
    renderView({ autoScroll: false });
  },

  onThemeChange(nextTheme) {
    theme = nextTheme;
    renderView({ autoScroll: false });
  },

  async onExport(format) {
    if (format === 'print-html') {
      return {
        mimeType: 'text/html',
        data: renderPrintHtml(buildRenderState()),
        filename: 'person-list.html',
      };
    }
    throw new Error(`Unsupported export format: ${format}`);
  },

  onDestroy() {
    view?.destroy();
    view = null;
    ctxRef = null;
  },
});
