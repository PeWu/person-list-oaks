/**
 * Unit tests for `person-list-oaks` filtering, sorting, column visibility,
 * outside-filter selection pinning, and printable export.
 */

import { describe, expect, it } from 'vitest';
import type { Sex, SimpleData, SimpleIndividual } from '@oaksjs/plugin';
import manifest from '../manifest.json';
import {
  buildDisplayList,
  buildDisplayListFromSorted,
  buildPersonRows,
  extractPersonRow,
  formatDate,
  normalizeSearchText,
  sanitizeSex,
  sortRows,
} from './data';
import { buildPrintHtml } from './export';
import { resolveLocale, SUPPORTED_LOCALES, tr } from './i18n';
import {
  computeSelectedScrollTop,
  computeVirtualRange,
  personRowDomId,
  renderTableBodyHtml,
  renderTableFootHtml,
  renderTableHeadHtml,
  resolveScrollBehavior,
  resolveVisibleColumns,
  ROW_HEIGHT,
  SMOOTH_SCROLL_MAX_ROWS,
} from './render';
import { buildSettingsSchema, DEFAULT_SETTINGS, resolveOptions } from './schema';
import type { PersonRow } from './types';

function buildSampleData(): SimpleData {
  return {
    individuals: [
      {
        id: 'I1',
        name: { given: 'Maria', surname: 'Skłodowska-Curie', full: 'Maria Skłodowska-Curie' },
        sex: 'F',
        birth: { date: { year: 1867, month: 11, day: 7, qualifier: 'exact' }, place: 'Warszawa' },
        death: { date: { year: 1934, month: 7, day: 4, qualifier: 'exact' }, place: 'Passy' },
        famc: [],
        fams: [],
        mediaIds: [],
      },
      {
        id: 'I2',
        name: { given: 'Pierre', surname: 'Curie', full: 'Pierre Curie' },
        sex: 'M',
        birth: { date: { year: 1859, month: 5, day: 15, qualifier: 'exact' }, place: 'Paris' },
        death: { date: { year: 1906, month: 4, day: 19, qualifier: 'exact' }, place: 'Paris' },
        famc: [],
        fams: [],
        mediaIds: [],
      },
      {
        id: 'I3',
        name: { given: 'Łukasz', surname: 'Kowalski', full: 'Łukasz Kowalski' },
        sex: 'M',
        birth: { date: { year: 1982, qualifier: 'exact' }, place: 'Kraków' },
        famc: [],
        fams: [],
        mediaIds: [],
      },
      {
        id: 'I4',
        name: { given: 'Anna', surname: 'Żółć', full: 'Anna Żółć' },
        sex: 'F',
        famc: [],
        fams: [],
        mediaIds: [],
      },
    ],
    families: [],
  };
}

describe('person-list-oaks', () => {
  it('normalizes diacritics including Polish ł for unified name, date, and place filtering', () => {
    expect(normalizeSearchText('Skłodowska-Curie')).toBe('sklodowska-curie');
    expect(normalizeSearchText('Łukasz Żółć')).toBe('lukasz zolc');

    const rows = buildPersonRows(buildSampleData(), tr('en'));

    // Name (diacritic-insensitive)
    const byName = buildDisplayList({
      allRows: rows,
      query: 'lukasz',
      selectedPersonId: null,
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });
    expect(byName.matched.map((r) => r.id)).toEqual(['I3']);

    // Birth/death place + year in the same query
    const byPlaceAndYear = buildDisplayList({
      allRows: rows,
      query: 'warszawa 1934',
      selectedPersonId: null,
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });
    expect(byPlaceAndYear.matched.map((r) => r.id)).toEqual(['I1']);

    // Death place match
    const byPlace = buildDisplayList({
      allRows: rows,
      query: 'paris',
      selectedPersonId: null,
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });
    expect(byPlace.matched.map((r) => r.id)).toEqual(['I2']);
  });

  it('keeps the selected person visible and marked when excluded by the active filter', () => {
    const strings = tr('en');
    const rows = buildPersonRows(buildSampleData(), strings);
    const display = buildDisplayList({
      allRows: rows,
      query: 'paris',
      selectedPersonId: 'I3',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });

    expect(display.matched.map((r) => r.id)).toEqual(['I2']);
    expect(display.outsideFilterSelected?.id).toBe('I3');

    const options = resolveOptions(DEFAULT_SETTINGS);
    const bodyHtml = renderTableBodyHtml({
      display,
      options,
      selectedPersonId: 'I3',
      strings,
    });
    const footHtml = renderTableFootHtml({ display, options, strings });
    expect(footHtml).toContain('data-outside-filter="true"');
    expect(footHtml).toContain(strings.outsideFilterBadge);
    expect(footHtml).toContain('data-person-id="I3"');
    expect(bodyHtml).not.toContain('data-person-id="I3"');
    expect(bodyHtml).toContain('data-person-id="I2"');

    // Also remains visible in tfoot when 0 people match the filter
    const zeroMatch = buildDisplayList({
      allRows: rows,
      query: 'nonexistent-place',
      selectedPersonId: 'I1',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });
    expect(zeroMatch.matched).toHaveLength(0);
    expect(zeroMatch.outsideFilterSelected?.id).toBe('I1');
    const zeroBodyHtml = renderTableBodyHtml({
      display: zeroMatch,
      options,
      selectedPersonId: 'I1',
      strings,
    });
    const zeroFootHtml = renderTableFootHtml({ display: zeroMatch, options, strings });
    expect(zeroFootHtml).toContain('data-person-id="I1"');
    expect(zeroBodyHtml).toContain(strings.noMatches);
  });

  it('sorts by last name, first name, and birth date with unknown dates always last', () => {
    const rows = buildPersonRows(buildSampleData(), tr('en'));

    expect(sortRows(rows, 'lastName', 'asc', 'en').map((r) => r.id)).toEqual([
      'I2',
      'I3',
      'I1',
      'I4',
    ]);
    expect(sortRows(rows, 'firstName', 'asc', 'en').map((r) => r.id)).toEqual([
      'I4',
      'I3',
      'I1',
      'I2',
    ]);
    expect(sortRows(rows, 'birthDate', 'asc', 'en').map((r) => r.id)).toEqual([
      'I2',
      'I1',
      'I3',
      'I4',
    ]);
    // Descending birth date keeps unknown birth date (I4) at the bottom
    expect(sortRows(rows, 'birthDate', 'desc', 'en').map((r) => r.id)).toEqual([
      'I3',
      'I1',
      'I2',
      'I4',
    ]);
  });

  it('respects configurable columns, fallback name column, and printable HTML export', () => {
    const strings = tr('pl');
    const rows = buildPersonRows(buildSampleData(), strings);

    // Fallback when all 6 columns are toggled off
    const allHidden = resolveOptions({
      ...DEFAULT_SETTINGS,
      showLastName: false,
      showFirstName: false,
      showBirthDate: false,
      showBirthPlace: false,
      showDeathDate: false,
      showDeathPlace: false,
    });
    expect(resolveVisibleColumns(allHidden.columns)).toEqual(['fullName']);

    const defaultOptions = resolveOptions(DEFAULT_SETTINGS);
    const headHtml = renderTableHeadHtml(defaultOptions, strings);
    expect(headHtml).toContain(strings.colLastName);
    expect(headHtml).toContain(strings.colFirstName);
    expect(headHtml).toContain(strings.colBirthDate);
    expect(headHtml).toContain(strings.colBirthPlace);
    expect(headHtml).toContain(strings.colDeathDate);
    expect(headHtml).not.toContain(strings.colDeathPlace);

    const display = buildDisplayList({
      allRows: rows,
      query: '',
      selectedPersonId: 'I1',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'pl',
    });
    const printHtml = buildPrintHtml({
      display,
      options: defaultOptions,
      strings,
      treeLabel: 'Curie',
      query: '',
    });
    expect(printHtml).toContain('<!DOCTYPE html>');
    expect(printHtml).toContain('Curie — Lista osób');
    expect(printHtml).toContain('Skłodowska-Curie');
  });

  it('virtualizes large 5,000-person lists and filters pre-sorted rows in milliseconds', () => {
    const strings = tr('en');
    const individuals = Array.from({ length: 5000 }, (_, i) => ({
      id: `I${i + 1}`,
      name: {
        given: `Person${i}`,
        surname: i % 50 === 0 ? 'Kowalski' : `Surname${i}`,
        full: `Person${i} ${i % 50 === 0 ? 'Kowalski' : `Surname${i}`}`,
      },
      sex: (i % 2 === 0 ? 'M' : 'F') as 'M' | 'F',
      birth: {
        date: { year: 1700 + (i % 300), qualifier: 'exact' as const },
        place: i % 10 === 0 ? 'Warszawa' : 'Kraków',
      },
      famc: [],
      fams: [],
      mediaIds: [],
    }));

    const rows = buildPersonRows({ individuals, families: [] }, strings);
    const sorted = sortRows(rows, 'lastName', 'asc', 'en');

    const t0 = performance.now();
    const display = buildDisplayListFromSorted({
      sortedRows: sorted,
      query: 'kowalski warszawa',
      selectedPersonId: 'I4201',
    });
    const elapsedMs = performance.now() - t0;

    expect(display.matched.length).toBe(100);
    expect(elapsedMs).toBeLessThan(50);

    // Virtual window for 5,000 rows only mounts a small slice around scrollTop
    const fullDisplay = buildDisplayListFromSorted({
      sortedRows: sorted,
      query: '',
      selectedPersonId: 'I2500',
    });
    const scrollTop = computeSelectedScrollTop({
      display: fullDisplay,
      selectedPersonId: 'I2500',
      currentScrollTop: 0,
      viewportHeight: 600,
      headerHeight: 33,
    });
    expect(scrollTop).not.toBeNull();

    const range = computeVirtualRange({
      totalRows: fullDisplay.matched.length,
      scrollTop: scrollTop ?? 0,
      viewportHeight: 600,
      headerHeight: 33,
    });
    expect(range.endIndex - range.startIndex).toBeLessThan(60);
    expect(range.topSpacerPx).toBe(range.startIndex * ROW_HEIGHT);

    const html = renderTableBodyHtml({
      display: fullDisplay,
      options: resolveOptions(DEFAULT_SETTINGS),
      selectedPersonId: 'I2500',
      strings,
      virtualRange: range,
    });
    expect(html).toContain('data-person-id="I2500"');
    expect(html).toContain('class="pl-spacer"');
  });

  it('uses smooth scrolling for nearby rows and jumps immediately for distant rows', () => {
    expect(resolveScrollBehavior(0, 10 * ROW_HEIGHT, 'smooth')).toBe('smooth');
    expect(resolveScrollBehavior(5000, 5000 - SMOOTH_SCROLL_MAX_ROWS * ROW_HEIGHT, 'smooth')).toBe(
      'smooth',
    );

    expect(resolveScrollBehavior(0, (SMOOTH_SCROLL_MAX_ROWS + 1) * ROW_HEIGHT, 'smooth')).toBe(
      'auto',
    );
    expect(resolveScrollBehavior(0, 4000 * ROW_HEIGHT, 'smooth')).toBe('auto');
    expect(resolveScrollBehavior(4000 * ROW_HEIGHT, 0, 'smooth')).toBe('auto');

    expect(resolveScrollBehavior(0, 5 * ROW_HEIGHT, 'auto')).toBe('auto');
    expect(resolveScrollBehavior(0, 5 * ROW_HEIGHT, 'instant')).toBe('instant');
  });

  it('sanitizes and escapes untrusted row.sex values in table rows and printable HTML export', () => {
    const strings = tr('en');
    const maliciousSex = '" onclick="alert(1)' as unknown as Sex;

    expect(sanitizeSex('M')).toBe('M');
    expect(sanitizeSex('F')).toBe('F');
    expect(sanitizeSex('X')).toBe('X');
    expect(sanitizeSex('U')).toBe('U');
    expect(sanitizeSex(maliciousSex)).toBe('U');
    expect(sanitizeSex(undefined)).toBe('U');

    // Via extractPersonRow
    const extracted = extractPersonRow(
      {
        id: 'I99',
        name: { given: 'Test', surname: 'User', full: 'Test User' },
        sex: maliciousSex,
        famc: [],
        fams: [],
        mediaIds: [],
      },
      strings,
    );
    expect(extracted.sex).toBe('U');

    // Even if a PersonRow object is constructed directly with an untrusted sex string
    const rawRow: PersonRow = {
      ...extracted,
      sex: maliciousSex,
    };
    const display = {
      matched: [rawRow],
      outsideFilterSelected: rawRow,
      totalCount: 1,
      hasFilter: true,
    };
    const options = resolveOptions(DEFAULT_SETTINGS);

    const bodyHtml = renderTableBodyHtml({
      display,
      options,
      selectedPersonId: null,
      strings,
    });
    expect(bodyHtml).toContain('data-sex="U"');
    expect(bodyHtml).not.toContain('onclick=');

    const footHtml = renderTableFootHtml({ display, options, strings });
    expect(footHtml).toContain('data-sex="U"');
    expect(footHtml).not.toContain('onclick=');

    const printHtml = buildPrintHtml({
      display,
      options,
      strings,
      locale: 'en',
      treeLabel: 'Tree',
      query: '',
    });
    expect(printHtml).toContain('class="sex-U"');
    expect(printHtml).not.toContain('onclick=');
  });

  it('guards missing person.name and renders localized N.N. fallback instead of blank cells or raw IDs', () => {
    const strings = tr('en');
    const unnamedMissingName = {
      id: '@I404@',
      name: undefined,
      sex: 'U',
      famc: [],
      fams: [],
      mediaIds: [],
    } as unknown as SimpleIndividual;
    const unnamedEmptyName: SimpleIndividual = {
      id: '@I405@',
      name: { given: '', surname: '', full: '' },
      sex: 'U',
      famc: [],
      fams: [],
      mediaIds: [],
    };

    const row1 = extractPersonRow(unnamedMissingName, strings);
    const row2 = extractPersonRow(unnamedEmptyName, strings);

    expect(row1.fullName).toBe('N.N.');
    expect(row1.firstName).toBe('');
    expect(row1.lastName).toBe('');
    expect(row2.fullName).toBe('N.N.');

    const display = buildDisplayList({
      allRows: [row1, row2],
      query: '',
      selectedPersonId: null,
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });

    // Default columns: N.N. appears in first name column (lastName), never raw ID in cell text
    const defaultOptions = resolveOptions(DEFAULT_SETTINGS);
    const bodyHtml = renderTableBodyHtml({
      display,
      options: defaultOptions,
      selectedPersonId: null,
      strings,
    });
    expect(bodyHtml).toContain('>N.N.</td>');
    expect(bodyHtml).not.toContain('>@I404@<');
    expect(bodyHtml).not.toContain('>@I405@<');

    // When lastName is hidden, N.N. appears in firstName column
    const firstOnlyOptions = resolveOptions({ ...DEFAULT_SETTINGS, showLastName: false });
    const firstOnlyHtml = renderTableBodyHtml({
      display,
      options: firstOnlyOptions,
      selectedPersonId: null,
      strings,
    });
    expect(firstOnlyHtml).toContain('>N.N.</td>');

    // Printable HTML export also shows N.N.
    const printHtml = buildPrintHtml({
      display,
      options: defaultOptions,
      strings,
      locale: 'en',
      treeLabel: 'Tree',
      query: '',
    });
    expect(printHtml).toContain('<td>N.N.</td>');
  });

  it('uses rootPersonId to hide redundant root button and display a neutral root badge', () => {
    const strings = tr('en');
    const rows = buildPersonRows(buildSampleData(), strings);
    const display = buildDisplayList({
      allRows: rows,
      query: '',
      selectedPersonId: 'I2',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });
    const options = resolveOptions(DEFAULT_SETTINGS);

    const bodyHtml = renderTableBodyHtml({
      display,
      options,
      selectedPersonId: 'I2',
      rootPersonId: 'I1',
      strings,
    });

    // Root row I1 has data-root="true", root badge, and no root action button
    expect(bodyHtml).toContain('data-person-id="I1" data-sex="F" data-root="true"');
    expect(bodyHtml).toContain(`class="pl-root-badge"`);
    expect(bodyHtml).toContain(`>${strings.currentRootBadge}</span>`);
    expect(bodyHtml).not.toContain('data-root-person-id="I1"');

    // Non-root row I2 still has the root action button
    expect(bodyHtml).toContain('data-root-person-id="I2"');

    // Outside-filter sticky footer row also hides root button and shows badge when it is the root
    const filteredDisplay = buildDisplayList({
      allRows: rows,
      query: 'paris',
      selectedPersonId: 'I1',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });
    const footHtml = renderTableFootHtml({
      display: filteredDisplay,
      options,
      rootPersonId: 'I1',
      strings,
    });
    expect(footHtml).toContain('data-root="true"');
    expect(footHtml).toContain('class="pl-root-badge"');
    expect(footHtml).not.toContain('data-root-person-id="I1"');
  });

  it('does not duplicate fullName in the first cell of root or outside-filter rows when the column value is empty', () => {
    const strings = tr('en');
    const givenOnly: SimpleIndividual = {
      id: 'I50',
      name: { given: 'Madonna', surname: '', full: 'Madonna' },
      sex: 'F',
      famc: [],
      fams: [],
      mediaIds: [],
    };
    const row = extractPersonRow(givenOnly, strings);
    const display = {
      matched: [row],
      outsideFilterSelected: null,
      totalCount: 1,
      hasFilter: false,
    };

    // Root row with empty lastName should keep lastName cell empty rather than duplicating fullName
    const defaultHtml = renderTableBodyHtml({
      display,
      options: resolveOptions(DEFAULT_SETTINGS),
      selectedPersonId: null,
      rootPersonId: 'I50',
      strings,
    });
    expect(defaultHtml).toContain('<span class="pl-cell-text"></span>');

    // Root row whose first visible column is birthDate (empty) should not inject fullName into birthDate
    const birthDateFirst = resolveOptions({
      ...DEFAULT_SETTINGS,
      showLastName: false,
      showFirstName: false,
    });
    const dateFirstHtml = renderTableBodyHtml({
      display,
      options: birthDateFirst,
      selectedPersonId: null,
      rootPersonId: 'I50',
      strings,
    });
    expect(dateFirstHtml).toContain('<span class="pl-cell-text"></span>');
    expect(dateFirstHtml).not.toContain('>Madonna</span>');
  });

  it('places aria-sort on <th> elements and gives the actions header a localized aria-label', () => {
    const enStrings = tr('en');
    const plStrings = tr('pl');
    const options = resolveOptions(DEFAULT_SETTINGS, {
      sortBy: 'birthDate',
      sortDirection: 'desc',
    });

    const headEn = renderTableHeadHtml(options, enStrings);
    expect(headEn).toContain('<th scope="col" aria-sort="descending">');
    expect(headEn).toContain('<th scope="col" aria-sort="none">');
    expect(headEn).not.toMatch(/<button[^>]+aria-sort=/);
    expect(headEn).toContain(
      `<th scope="col" class="pl-col-actions" aria-label="${enStrings.colActions}"></th>`,
    );

    const headPl = renderTableHeadHtml(options, plStrings);
    expect(headPl).toContain(
      `<th scope="col" class="pl-col-actions" aria-label="${plStrings.colActions}"></th>`,
    );
  });

  it('sets and escapes the lang attribute in printable HTML export', () => {
    const strings = tr('pl');
    const rows = buildPersonRows(buildSampleData(), strings);
    const display = buildDisplayList({
      allRows: rows,
      query: '',
      selectedPersonId: null,
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'pl',
    });
    const options = resolveOptions(DEFAULT_SETTINGS);

    const plHtml = buildPrintHtml({
      display,
      options,
      strings,
      locale: 'pl',
      treeLabel: 'Drzewo',
      query: '',
    });
    expect(plHtml).toContain('<html lang="pl">');

    const escapedLocaleHtml = buildPrintHtml({
      display,
      options,
      strings: tr('en'),
      locale: 'en" onclick="alert(1)',
      treeLabel: 'Tree',
      query: '',
    });
    expect(escapedLocaleHtml).toContain('<html lang="en&quot; onclick=&quot;alert(1)">');
  });

  it('supports all 15 locales with key, placeholder, and manifest.json parity', () => {
    const expectedLocales = [
      'bg',
      'cs',
      'de',
      'en',
      'es',
      'fi',
      'fr',
      'hu',
      'it',
      'nl',
      'pl',
      'pt',
      'ru',
      'sv',
      'uk',
    ] as const;
    expect(SUPPORTED_LOCALES).toEqual(expectedLocales);

    const en = tr('en');
    const enKeys = Object.keys(en).sort() as Array<keyof typeof en>;
    expect(en.title).toBe(manifest.title);

    const manifestLocales = manifest.locales as Record<
      string,
      { title: string; description: string; readme?: string }
    >;
    expect(Object.keys(manifestLocales).sort()).toEqual(expectedLocales.filter((l) => l !== 'en'));

    for (const locale of expectedLocales) {
      expect(resolveLocale(locale)).toBe(locale);
      const strings = tr(locale);
      expect(Object.keys(strings).sort()).toEqual(enKeys);

      if (locale !== 'en') {
        const entry = manifestLocales[locale]!;
        expect(strings.title).toBe(entry.title);
        expect(entry.title.length).toBeGreaterThan(0);
        expect(entry.title.length).toBeLessThanOrEqual(120);
        expect(entry.description.length).toBeGreaterThan(0);
        expect(entry.description.length).toBeLessThanOrEqual(500);
        expect(entry.readme).toBeUndefined();
      }

      for (const key of enKeys) {
        expect(typeof strings[key]).toBe(typeof en[key]);
        if (typeof strings[key] === 'string') {
          expect(strings[key].trim().length).toBeGreaterThan(0);
        }
      }

      const matchText = strings.matchCount(2, 5);
      expect(matchText).toContain('2');
      expect(matchText).toContain('5');

      for (const count of [0, 1, 2, 5, 11, 21, 22]) {
        const totalText = strings.totalCount(count);
        expect(totalText).toContain(String(count));
      }

      const asc = strings.sortAscTitle('Col');
      const desc = strings.sortDescTitle('Col');
      expect(asc).toContain('Col');
      expect(desc).toContain('Col');
      expect(asc).not.toBe(desc);

      const filteredPrint = strings.printSubtitle(2, 5, 'Curie');
      expect(filteredPrint).toContain('2');
      expect(filteredPrint).toContain('5');
      expect(filteredPrint).toContain('Curie');

      expect(strings.printSubtitle(5, 5, '')).toContain('5');
      expect(strings.printSubtitle(1, 1, '')).toContain('1');
    }

    // Primary subtag extraction and fallback handling
    expect(resolveLocale('de-DE')).toBe('de');
    expect(resolveLocale('pt_BR')).toBe('pt');
    expect(resolveLocale('uk_UA.UTF-8')).toBe('uk');
    expect(resolveLocale('fr@euro')).toBe('fr');
    expect(resolveLocale('  PL-pl  ')).toBe('pl');
    expect(resolveLocale('zh-Hant-TW')).toBe('en');
    expect(resolveLocale('sr@latin')).toBe('en');
    expect(resolveLocale('')).toBe('en');
    expect(resolveLocale(undefined)).toBe('en');
    expect(resolveLocale('toString')).toBe('en');
    expect(resolveLocale('constructor')).toBe('en');
    expect(tr('unknown')).toBe(en);
  });

  it('formats dates using compact formatSimpleDate and adds print pagination + alert/rowindex semantics', () => {
    expect(formatDate({ year: 1982, month: 5, day: 14, qualifier: 'exact' }, 'en')).toBe(
      '1982-05-14',
    );
    expect(formatDate({ year: 1924, qualifier: 'about' }, 'en')).toBe('~1924');
    expect(formatDate({ year: 1924, qualifier: 'before' }, 'pl')).toBe('<1924');
    expect(formatDate({ year: 1924, qualifier: 'after' }, 'pl')).toBe('>1924');
    expect(formatDate({ year: 1920, qualifier: 'between', end: { year: 1925 } }, 'en')).toBe(
      '1920–1925',
    );

    const strings = tr('en');
    const options = resolveOptions(DEFAULT_SETTINGS);
    const errorHtml = renderTableBodyHtml({
      display: { matched: [], outsideFilterSelected: null, totalCount: 0, hasFilter: false },
      options,
      selectedPersonId: null,
      strings,
      errorMessage: strings.loadError,
    });
    expect(errorHtml).toContain('role="alert"');

    const rows = buildPersonRows(buildSampleData(), strings, 'en');
    const display = buildDisplayList({
      allRows: rows,
      query: 'paris',
      selectedPersonId: 'I3',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
    });
    const footHtml = renderTableFootHtml({ display, options, strings });
    expect(footHtml).toContain(`id="${personRowDomId('I3')}"`);
    expect(footHtml).toContain('aria-rowindex="3"');

    const printHtml = buildPrintHtml({
      display,
      options,
      strings,
      locale: 'en',
      treeLabel: 'Tree',
      query: '',
    });
    expect(printHtml).toContain('@page { margin: 12mm; }');
    expect(printHtml).toContain('thead { display: table-header-group; }');
    expect(printHtml).toContain('tr { break-inside: avoid; }');
  });

  it('builds localized settings schema aligned with DEFAULT_SETTINGS', () => {
    const enSchema = buildSettingsSchema('en');
    const plSchema = buildSettingsSchema('pl');

    expect(enSchema.sections.map((s) => s.id)).toEqual(['columns', 'appearance']);
    expect(plSchema.sections.map((s) => s.id)).toEqual(['columns', 'appearance']);

    const schemaKeys = enSchema.sections.flatMap((s) => s.fields.map((f) => f.key)).sort();
    expect(schemaKeys).toEqual(Object.keys(DEFAULT_SETTINGS).sort());
    expect(schemaKeys).not.toContain('sortBy');
    expect(schemaKeys).not.toContain('sortDirection');

    for (const section of enSchema.sections) {
      for (const field of section.fields) {
        expect(DEFAULT_SETTINGS[field.key]).toBe(field.default);
      }
    }
    expect(plSchema.sections[0]?.title).toBe('Kolumny');
    expect(plSchema.sections[1]?.title).toBe('Wygląd');
  });
});
