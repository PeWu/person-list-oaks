/**
 * OAKS v1 protocol & lifecycle tests for `person-list-oaks` using `createMockPluginHost`.
 */

import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createPlugin, type SimpleData, type SimpleIndividual } from '@oaksjs/plugin';
import { createMockPluginHost } from '@oaksjs/devtools/test-harness';
import { createPersonListPluginCallbacks } from './index';

// ---------------------------------------------------------------------------
// Minimal DOM shim for running plugin lifecycle tests in Vitest's node env
// ---------------------------------------------------------------------------

type Listener = (event: FakeEvent) => void;

interface FakeEvent {
  type: string;
  target: FakeElement | null;
  key?: string;
  defaultPrevented: boolean;
  propagationStopped: boolean;
  preventDefault(): void;
  stopPropagation(): void;
}

class FakeClassList {
  private readonly set = new Set<string>();
  constructor(private readonly el: FakeElement) {}
  add(...names: string[]): void {
    for (const n of names) if (n) this.set.add(n);
    this.sync();
  }
  remove(...names: string[]): void {
    for (const n of names) this.set.delete(n);
    this.sync();
  }
  toggle(name: string, force?: boolean): boolean {
    const next = force !== undefined ? force : !this.set.has(name);
    if (next) this.set.add(name);
    else this.set.delete(name);
    this.sync();
    return next;
  }
  contains(name: string): boolean {
    return this.set.has(name);
  }
  setFromString(value: string): void {
    this.set.clear();
    for (const part of value.split(/\s+/)) {
      if (part) this.set.add(part);
    }
  }
  toString(): string {
    return [...this.set].join(' ');
  }
  private sync(): void {
    this.el._className = this.toString();
  }
}

class FakeElement {
  readonly tagName: string;
  id = '';
  _className = '';
  readonly classList: FakeClassList;
  readonly style: Record<string, string> = {};
  readonly dataset: Record<string, string> = {};
  readonly attributes = new Map<string, string>();
  readonly children: FakeElement[] = [];
  parentNode: FakeElement | null = null;
  textContent = '';
  innerHTML = '';
  value = '';
  placeholder = '';
  title = '';
  type = '';
  autocomplete = '';
  spellcheck = false;
  tabIndex = -1;
  scrollTop = 0;
  clientHeight = 600;
  offsetHeight = 33;
  private readonly listeners = new Map<string, Listener[]>();

  constructor(
    tag: string,
    private readonly ownerDoc: FakeDocument,
  ) {
    this.tagName = tag.toUpperCase();
    this.classList = new FakeClassList(this);
  }

  get className(): string {
    return this._className;
  }
  set className(v: string) {
    this._className = v;
    this.classList.setFromString(v);
  }

  setAttribute(name: string, value: string): void {
    this.attributes.set(name, String(value));
    if (name === 'id') this.id = String(value);
    if (name.startsWith('data-')) {
      const camel = name.slice(5).replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      this.dataset[camel] = String(value);
    }
  }

  getAttribute(name: string): string | null {
    return this.attributes.get(name) ?? null;
  }

  removeAttribute(name: string): void {
    this.attributes.delete(name);
  }

  appendChild(child: FakeElement): FakeElement {
    if (child.parentNode) {
      const idx = child.parentNode.children.indexOf(child);
      if (idx !== -1) child.parentNode.children.splice(idx, 1);
    }
    child.parentNode = this;
    this.children.push(child);
    return child;
  }

  append(...nodes: FakeElement[]): void {
    for (const n of nodes) this.appendChild(n);
  }

  replaceChildren(...nodes: FakeElement[]): void {
    for (const c of this.children) c.parentNode = null;
    this.children.length = 0;
    this.innerHTML = '';
    for (const n of nodes) this.appendChild(n);
  }

  remove(): void {
    if (!this.parentNode) return;
    const idx = this.parentNode.children.indexOf(this);
    if (idx !== -1) this.parentNode.children.splice(idx, 1);
    this.parentNode = null;
  }

  contains(node: FakeElement | null): boolean {
    let cur: FakeElement | null = node;
    while (cur) {
      if (cur === this) return true;
      cur = cur.parentNode;
    }
    return false;
  }

  addEventListener(type: string, listener: Listener): void {
    const list = this.listeners.get(type) ?? [];
    list.push(listener);
    this.listeners.set(type, list);
  }

  dispatchEvent(init: { type: string; target?: FakeElement | null; key?: string }): FakeEvent {
    const event: FakeEvent = {
      type: init.type,
      target: init.target ?? this,
      key: init.key,
      defaultPrevented: false,
      propagationStopped: false,
      preventDefault() {
        this.defaultPrevented = true;
      },
      stopPropagation() {
        this.propagationStopped = true;
      },
    };
    for (const fn of this.listeners.get(init.type) ?? []) {
      fn(event);
    }
    return event;
  }

  focus(): void {
    this.ownerDoc.activeElement = this;
  }

  select(): void {
    // no-op
  }

  scrollTo(opts: { top?: number }): void {
    if (typeof opts?.top === 'number') this.scrollTop = opts.top;
  }

  matches(selector: string): boolean {
    for (const part of selector.split(',').map((s) => s.trim())) {
      if (part === '[data-root-person-id]' && this.dataset.rootPersonId !== undefined) return true;
      if (part === 'tr[data-person-id]' && this.tagName === 'TR' && this.dataset.personId)
        return true;
      if (part === '[data-sort-field]' && this.dataset.sortField !== undefined) return true;
      if (
        part === 'tr.pl-selected' &&
        this.tagName === 'TR' &&
        this.classList.contains('pl-selected')
      )
        return true;
      if (part.toUpperCase() === this.tagName) return true;
    }
    return false;
  }

  closest(selector: string): FakeElement | null {
    let cur: FakeElement | null = this;
    while (cur) {
      if (cur.matches(selector)) return cur;
      cur = cur.parentNode;
    }
    return null;
  }

  querySelector(selector: string): FakeElement | null {
    if (selector === 'tr.pl-selected' && this.innerHTML.includes('pl-selected')) {
      const el = new FakeElement('tr', this.ownerDoc);
      el.classList.add('pl-selected');
      return el;
    }
    return this.querySelectorAll(selector)[0] ?? null;
  }

  querySelectorAll(selector: string): FakeElement[] {
    const out: FakeElement[] = [];
    const visit = (node: FakeElement) => {
      for (const child of node.children) {
        if (child.matches(selector)) out.push(child);
        visit(child);
      }
    };
    visit(this);
    return out;
  }
}

class FakeDocument {
  readonly documentElement: FakeElement;
  readonly head: FakeElement;
  readonly body: FakeElement;
  readonly app: FakeElement;
  activeElement: FakeElement | null = null;

  constructor() {
    this.documentElement = new FakeElement('html', this);
    this.head = new FakeElement('head', this);
    this.body = new FakeElement('body', this);
    this.app = new FakeElement('div', this);
    this.app.id = 'app';
    this.body.appendChild(this.app);
    this.documentElement.append(this.head, this.body);
  }

  createElement(tag: string): FakeElement {
    return new FakeElement(tag, this);
  }

  getElementById(id: string): FakeElement | null {
    const find = (node: FakeElement): FakeElement | null => {
      if (node.id === id) return node;
      for (const c of node.children) {
        const hit = find(c);
        if (hit) return hit;
      }
      return null;
    };
    return find(this.documentElement);
  }

  findByClass(className: string): FakeElement | null {
    const find = (node: FakeElement): FakeElement | null => {
      if (node.classList.contains(className)) return node;
      for (const c of node.children) {
        const hit = find(c);
        if (hit) return hit;
      }
      return null;
    };
    return find(this.documentElement);
  }

  findByTag(tagName: string): FakeElement | null {
    const target = tagName.toUpperCase();
    const find = (node: FakeElement): FakeElement | null => {
      if (node.tagName === target) return node;
      for (const c of node.children) {
        const hit = find(c);
        if (hit) return hit;
      }
      return null;
    };
    return find(this.documentElement);
  }
}

function makePerson(
  id: string,
  given: string,
  surname: string,
  sex: 'M' | 'F' = 'M',
  birthYear?: number,
): SimpleIndividual {
  return {
    id,
    name: { given, surname, full: `${given} ${surname}`.trim() },
    sex,
    ...(birthYear ? { birth: { date: { year: birthYear, qualifier: 'exact' } } } : {}),
    famc: [],
    fams: [],
    mediaIds: [],
  };
}

function makeDataset(...people: SimpleIndividual[]): SimpleData {
  return { individuals: people, families: [] };
}

function subgraph(data: SimpleData, complete = false) {
  return { format: 'simple' as const, data, complete };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------

describe('person-list-oaks protocol & lifecycle', () => {
  let fakeDoc: FakeDocument;
  const prevGlobals: Record<string, unknown> = {};

  beforeEach(() => {
    fakeDoc = new FakeDocument();
    const g = globalThis as Record<string, unknown>;
    for (const key of [
      'document',
      'window',
      'ResizeObserver',
      'requestAnimationFrame',
      'cancelAnimationFrame',
    ]) {
      prevGlobals[key] = g[key];
    }
    g.document = fakeDoc;
    g.window = { getSelection: () => ({ removeAllRanges() {} }) };
    g.ResizeObserver = class {
      observe() {}
      disconnect() {}
    };
    g.requestAnimationFrame = (cb: () => void) => {
      cb();
      return 1;
    };
    g.cancelAnimationFrame = () => {};
  });

  afterEach(() => {
    const g = globalThis as Record<string, unknown>;
    for (const [key, val] of Object.entries(prevGlobals)) {
      if (val === undefined) delete g[key];
      else g[key] = val;
    }
  });

  it('initializes on an eager source, restores pluginState, and sets grid ARIA attributes', async () => {
    const data = makeDataset(
      makePerson('I1', 'Maria', 'Skłodowska', 'F', 1867),
      makePerson('I2', 'Pierre', 'Curie', 'M', 1859),
    );
    const host = createMockPluginHost({
      defaultData: data,
      sourceInfo: { isEager: true, label: 'Curie Family' },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      const ready = await host.init({
        rootPersonId: 'I1',
        selectedPersonId: 'I2',
        locale: 'en',
        theme: 'light',
        pluginState: { sortBy: 'birthDate', sortDirection: 'desc', searchQuery: 'curie' },
      });

      expect(ready.supportedExports).toEqual(['print-html']);
      expect(ready.settingsSchema?.sections.map((s) => s.id)).toEqual(['columns', 'appearance']);
      expect(host.queries.some((q) => q.method === 'getAll')).toBe(true);
      expect(host.fatalErrors).toEqual([]);

      const table = fakeDoc.findByTag('table');
      expect(table?.getAttribute('role')).toBe('grid');
      expect(table?.getAttribute('aria-label')).toBe('Person List');
      expect(table?.getAttribute('aria-rowcount')).toBe('2');

      const tbody = fakeDoc.findByTag('tbody');
      expect(tbody?.innerHTML).toContain('data-person-id="I2"');
      expect(tbody?.innerHTML).toContain('aria-rowindex="2"');
      expect(tbody?.innerHTML).not.toContain('data-person-id="I1"');
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('handles onRootPersonChange, onSettingsChange default reset, onLocaleChange, onThemeChange, and onExport', async () => {
    const data = makeDataset(
      makePerson('I1', 'Maria', 'Skłodowska', 'F', 1867),
      makePerson('I2', 'Pierre', 'Curie', 'M', 1859),
    );
    const host = createMockPluginHost({
      defaultData: data,
      sourceInfo: { isEager: true, label: 'Curie' },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({
        rootPersonId: 'I1',
        selectedPersonId: 'I1',
        locale: 'en',
        theme: 'light',
        settings: { showBirthDate: false, showDeathPlace: true },
      });

      const thead = fakeDoc.findByTag('thead');
      expect(thead?.innerHTML).not.toContain('Birth date');
      expect(thead?.innerHTML).toContain('Death place');

      // onSettingsChange with empty object resets omitted keys back to DEFAULT_SETTINGS via mergeSettings
      await host.setSettings({});
      expect(thead?.innerHTML).toContain('Birth date');
      expect(thead?.innerHTML).not.toContain('Death place');

      // onRootPersonChange moves root badge to I2
      await host.setRootPerson('I2');
      const tbody = fakeDoc.findByTag('tbody');
      expect(tbody?.innerHTML).toContain('data-person-id="I2" data-sex="M" data-root="true"');

      // onLocaleChange pushes localized schema and updates table aria-label
      await host.setLocale('pl');
      expect(host.settingsSchemas.length).toBeGreaterThanOrEqual(1);
      expect(host.settingsSchemas.at(-1)?.sections[0]?.title).toBe('Kolumny');
      expect(fakeDoc.findByTag('table')?.getAttribute('aria-label')).toBe('Lista osób');

      // onThemeChange updates documentElement data-theme
      await host.setTheme('dark');
      expect(
        fakeDoc.documentElement.getAttribute('data-theme') ?? fakeDoc.documentElement.dataset.theme,
      ).toBe('dark');

      // onExport('print-html') produces localized HTML
      const exported = await host.exportChart('print-html');
      expect(exported.mimeType).toBe('text/html');
      expect(exported.filename).toBe('person-list.html');
      expect(String(exported.data)).toContain('Curie — Lista osób');
      expect(String(exported.data)).toContain('Skłodowska');
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('guards superseded async lookups on onSelectedPersonChange', async () => {
    const p1 = makePerson('I1', 'Root', 'Person', 'M', 1900);
    const p3 = makePerson('I3', 'Slow', 'Lookup', 'F', 1910);
    const p4 = makePerson('I4', 'Fast', 'Lookup', 'M', 1920);

    const slowLookup = deferred<SimpleData>();
    const fastLookup = deferred<SimpleData>();

    const host = createMockPluginHost({
      sourceInfo: { isEager: false, label: 'Remote' },
      onGetAncestors: () => subgraph(makeDataset(p1)),
      onGetDescendants: () => subgraph(makeDataset()),
      onGetPeople: async (params) => {
        if (params.ids.includes('I1')) return subgraph(makeDataset(p1));
        if (params.ids.includes('I3')) return subgraph(await slowLookup.promise);
        if (params.ids.includes('I4')) return subgraph(await fastLookup.promise);
        return subgraph(makeDataset());
      },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({ rootPersonId: 'I1', selectedPersonId: 'I1' });

      // Start slow lookup for I3, then supersede with I4 before I3 resolves
      const sel3 = host.setSelectedPerson('I3');
      await host.flush(5);
      const sel4 = host.setSelectedPerson('I4');
      fastLookup.resolve(makeDataset(p4));
      await sel4;
      slowLookup.resolve(makeDataset(p3));
      await sel3;
      await host.flush(10);

      const tbody = fakeDoc.findByTag('tbody');
      expect(tbody?.innerHTML).toContain('data-person-id="I4" data-sex="M" aria-selected="true"');
      expect(tbody?.innerHTML).not.toContain(
        'data-person-id="I3" data-sex="F" aria-selected="true"',
      );
      expect(host.fatalErrors).toEqual([]);
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('merges lazy-source loadData into live loadedData without overwriting concurrent ensurePersonLoaded merges and preserves cache on null root', async () => {
    const p1 = makePerson('I1', 'Alice', 'Alpha', 'F', 1900);
    const p2 = makePerson('I2', 'Bob', 'Beta', 'M', 1920);
    const p3 = makePerson('I3', 'Cara', 'Gamma', 'F', 1930);

    const slowAncestors = deferred<SimpleData>();

    const host = createMockPluginHost({
      sourceInfo: { isEager: false, label: 'Remote' },
      onGetAncestors: async (params) => {
        if (params.personId === 'I2') {
          return subgraph(await slowAncestors.promise);
        }
        return subgraph(makeDataset(p1));
      },
      onGetDescendants: () => subgraph(makeDataset()),
      onGetPeople: (params) => {
        if (params.ids.includes('I3')) return subgraph(makeDataset(p3));
        if (params.ids.includes('I2')) return subgraph(makeDataset(p2));
        return subgraph(makeDataset(p1));
      },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({ rootPersonId: 'I1', selectedPersonId: 'I1' });

      // Start slow root change to I2; while it's awaiting, select I3 so ensurePersonLoaded merges I3
      const rootChange = host.setRootPerson('I2');
      await host.flush(5);
      await host.setSelectedPerson('I3');
      slowAncestors.resolve(makeDataset(p2));
      await rootChange;
      await host.flush(10);

      const tbody = fakeDoc.findByTag('tbody');
      expect(tbody?.innerHTML).toContain('data-person-id="I1"');
      expect(tbody?.innerHTML).toContain('data-person-id="I2"');
      expect(tbody?.innerHTML).toContain('data-person-id="I3"');

      // Clearing root person on a lazy source preserves cached profiles
      await host.setRootPerson(null);
      expect(tbody?.innerHTML).toContain('data-person-id="I1"');
      expect(tbody?.innerHTML).toContain('data-person-id="I2"');
      expect(tbody?.innerHTML).toContain('data-person-id="I3"');
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('swallows OaksProtocolError(CANCELLED) without reporting fatal errors', async () => {
    const host = createMockPluginHost({
      sourceInfo: { isEager: true },
      onGetAll: () => {
        throw {
          code: 'CANCELLED',
          message: 'Request cancelled by host',
          retryable: false,
        };
      },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      const ready = await host.init({ rootPersonId: null, selectedPersonId: null });
      expect(ready.supportedExports).toEqual(['print-html']);
      expect(host.fatalErrors).toEqual([]);
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('renders empty state with 100% table minWidth and cleans up DOM/styles on destroy', async () => {
    const host = createMockPluginHost({
      defaultData: makeDataset(),
      sourceInfo: { isEager: true },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({ rootPersonId: null, selectedPersonId: null });

      const table = fakeDoc.findByTag('table');
      const tbody = fakeDoc.findByTag('tbody');
      expect(tbody?.innerHTML).toContain('No people to display.');
      expect(table?.style.minWidth).toBe('100%');
      expect(fakeDoc.getElementById('person-list-oaks-style')).not.toBeNull();

      // Destroy tears down DOM and style element
      plugin.destroy();
      expect(fakeDoc.app.children).toHaveLength(0);
      expect(fakeDoc.getElementById('person-list-oaks-style')).toBeNull();
    } finally {
      host.close();
    }
  });

  it('ignores double-clicks on root action buttons and navigates upward from sticky tfoot', async () => {
    const data = makeDataset(
      makePerson('I1', 'Alice', 'Alpha', 'F', 1900),
      makePerson('I2', 'Bob', 'Beta', 'M', 1910),
      makePerson('I3', 'Zoe', 'Zeta', 'F', 1920),
    );
    const host = createMockPluginHost({
      defaultData: data,
      sourceInfo: { isEager: true },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({
        rootPersonId: 'I1',
        selectedPersonId: 'I3',
        pluginState: { searchQuery: 'alpha' },
      });

      // With filter 'alpha', I1 is matched in tbody and I3 is pinned in sticky tfoot.
      // Pressing ArrowUp should move from the bottom-pinned I3 into the last matched row (I1).
      const tableWrap = fakeDoc.findByClass('pl-table-wrap');
      tableWrap?.dispatchEvent({ type: 'keydown', target: tableWrap, key: 'ArrowUp' });
      await host.flush(5);
      expect(host.selectedPeople.at(-1)).toBe('I1');

      // Double-clicking a [data-root-person-id] button inside tbody must not trigger setRootPerson
      const tbody = fakeDoc.findByTag('tbody')!;
      const tr = fakeDoc.createElement('tr');
      tr.dataset.personId = 'I2';
      const btn = fakeDoc.createElement('button');
      btn.dataset.rootPersonId = 'I2';
      tr.appendChild(btn);
      tbody.appendChild(tr);

      const beforeCount = host.rootRequests.length;
      tbody.dispatchEvent({ type: 'dblclick', target: btn });
      await host.flush(5);
      expect(host.rootRequests.length).toBe(beforeCount);
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('catches non-CANCELLED getAll errors, renders an in-pane error state, and still completes onInit', async () => {
    const host = createMockPluginHost({
      sourceInfo: { isEager: true },
      onGetAll: () => {
        throw {
          code: 'SOURCE_ERROR',
          message: 'Backend unavailable',
          retryable: true,
        };
      },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      const ready = await host.init({
        rootPersonId: null,
        selectedPersonId: null,
        locale: 'en',
      });

      expect(ready.supportedExports).toEqual(['print-html']);
      expect(ready.settingsSchema?.sections.map((s) => s.id)).toEqual(['columns', 'appearance']);
      expect(host.fatalErrors).toEqual([]);

      const table = fakeDoc.findByTag('table');
      const tbody = fakeDoc.findByTag('tbody');
      expect(tbody?.innerHTML).toContain('Could not load people from this data source.');
      expect(tbody?.innerHTML).toContain('role="alert"');
      expect(table?.style.minWidth).toBe('100%');
      expect(table?.getAttribute('aria-rowcount')).toBe('1');
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('shows in-pane load error when all lazy-source queries fail with non-CANCELLED errors', async () => {
    const fail = () => {
      throw {
        code: 'SOURCE_ERROR',
        message: 'Remote source failed',
        retryable: true,
      };
    };
    const host = createMockPluginHost({
      sourceInfo: { isEager: false, label: 'Remote' },
      onGetAncestors: fail,
      onGetDescendants: fail,
      onGetPeople: fail,
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({ rootPersonId: 'I1', selectedPersonId: 'I1', locale: 'en' });

      const tbody = fakeDoc.findByTag('tbody');
      expect(tbody?.innerHTML).toContain('Could not load people from this data source.');
      expect(tbody?.innerHTML).toContain('role="alert"');
      expect(tbody?.innerHTML).not.toContain('No people to display.');
      expect(host.fatalErrors).toEqual([]);
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('rejects unsupported export formats cleanly', async () => {
    const data = makeDataset(makePerson('I1', 'Maria', 'Skłodowska', 'F', 1867));
    const host = createMockPluginHost({
      defaultData: data,
      sourceInfo: { isEager: true },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({ rootPersonId: 'I1', selectedPersonId: 'I1' });

      await expect(host.exportChart('svg')).rejects.toThrow(/Unsupported export format: svg/);
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('supports Home, End, PageDown, and PageUp keyboard navigation and sets aria-rowcount/aria-rowindex', async () => {
    const people = Array.from({ length: 25 }, (_, i) => {
      const n = String(i + 1).padStart(2, '0');
      return makePerson(`I${n}`, `Person${n}`, `Surname${n}`, i % 2 === 0 ? 'M' : 'F', 1900 + i);
    });
    const host = createMockPluginHost({
      defaultData: makeDataset(...people),
      sourceInfo: { isEager: true },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({ rootPersonId: 'I01', selectedPersonId: 'I01' });

      const table = fakeDoc.findByTag('table')!;
      const tbody = fakeDoc.findByTag('tbody')!;
      const tableWrap = fakeDoc.findByClass('pl-table-wrap')!;
      // 33px header + 5 * 33px visible rows = 198px clientHeight -> page step = 5
      tableWrap.clientHeight = 198;

      expect(table.getAttribute('aria-rowcount')).toBe('26');
      expect(tbody.innerHTML).toContain('aria-rowindex="2"');
      expect(tableWrap.getAttribute('aria-activedescendant')).toBe('pl-row-I01');

      // PageDown moves from index 0 (I01) to index 5 (I06)
      tableWrap.dispatchEvent({ type: 'keydown', target: tableWrap, key: 'PageDown' });
      await host.flush(5);
      expect(host.selectedPeople.at(-1)).toBe('I06');
      expect(tableWrap.getAttribute('aria-activedescendant')).toBe('pl-row-I06');

      // End jumps to the last row (I25)
      tableWrap.dispatchEvent({ type: 'keydown', target: tableWrap, key: 'End' });
      await host.flush(5);
      expect(host.selectedPeople.at(-1)).toBe('I25');
      expect(tableWrap.getAttribute('aria-activedescendant')).toBe('pl-row-I25');

      // PageUp moves back by 5 rows from index 24 (I25) to index 19 (I20)
      tableWrap.dispatchEvent({ type: 'keydown', target: tableWrap, key: 'PageUp' });
      await host.flush(5);
      expect(host.selectedPeople.at(-1)).toBe('I20');
      expect(tableWrap.getAttribute('aria-activedescendant')).toBe('pl-row-I20');

      // Home jumps back to the first row (I01)
      tableWrap.dispatchEvent({ type: 'keydown', target: tableWrap, key: 'Home' });
      await host.flush(5);
      expect(host.selectedPeople.at(-1)).toBe('I01');
      expect(tableWrap.getAttribute('aria-activedescendant')).toBe('pl-row-I01');
    } finally {
      plugin.destroy();
      host.close();
    }
  });

  it('includes pinned outside-filter footer row in aria-rowcount and aria-rowindex', async () => {
    const data = makeDataset(
      makePerson('I1', 'Alice', 'Alpha', 'F', 1900),
      makePerson('I2', 'Zoe', 'Zeta', 'F', 1920),
    );
    const host = createMockPluginHost({
      defaultData: data,
      sourceInfo: { isEager: true },
    });
    const plugin = createPlugin<'simple'>(createPersonListPluginCallbacks(), { port: host.port });

    try {
      await host.waitForBooted();
      await host.init({
        rootPersonId: 'I1',
        selectedPersonId: 'I2',
        pluginState: { searchQuery: 'alpha' },
      });

      const table = fakeDoc.findByTag('table')!;
      const tfoot = fakeDoc.findByTag('tfoot')!;
      const tableWrap = fakeDoc.findByClass('pl-table-wrap')!;
      // Header (1) + 1 matched row (I1) + 1 pinned footer row (I2) = 3
      expect(table.getAttribute('aria-rowcount')).toBe('3');
      expect(tfoot.innerHTML).toContain('aria-rowindex="3"');
      expect(tableWrap.getAttribute('aria-activedescendant')).toBe('pl-row-I2');
    } finally {
      plugin.destroy();
      host.close();
    }
  });
});
