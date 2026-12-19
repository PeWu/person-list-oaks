/**
 * Unit tests for `person-list-oaks` filtering, sorting, column visibility,
 * outside-filter selection pinning, and printable export.
 */

import { describe, expect, it } from 'vitest';
import type { SimpleData } from '@oaksjs/plugin';
import {
  buildDisplayList,
  buildDisplayListFromSorted,
  buildPersonRows,
  normalizeSearchText,
  sortRows,
} from './data';
import { buildPrintHtml } from './export';
import { tr } from './i18n';
import {
  computeSelectedScrollTop,
  computeVirtualRange,
  renderTableBodyHtml,
  renderTableFootHtml,
  renderTableHeadHtml,
  resolveScrollBehavior,
  resolveVisibleColumns,
  ROW_HEIGHT,
  SMOOTH_SCROLL_MAX_ROWS,
} from './render';
import { DEFAULT_SETTINGS, resolveOptions } from './schema';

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
});
