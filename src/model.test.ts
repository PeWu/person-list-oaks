import type { SimpleIndividual } from '@oaksjs/plugin';
import { describe, expect, it } from 'vitest';
import { dateSortKey, extractNameParts, formatDate, normalizeSearchText } from './format.js';
import { DEFAULT_SETTINGS, tr } from './i18n.js';
import { buildPersonRows, computeListView, matchesQuery, sortPersonRows } from './model.js';
import { getVisibleColumns, resolveSexColor } from './view.js';

const SAMPLE_PEOPLE: SimpleIndividual[] = [
  {
    id: 'I1',
    name: { given: 'Jan', surname: 'Kowalski', full: 'Jan Kowalski' },
    sex: 'M',
    birth: { date: { year: 1890, month: 5, day: 14 }, place: 'Łódź, Poland' },
    death: { date: { year: 1962, month: 11, day: 2 }, place: 'Warszawa, Poland' },
    famc: [],
    fams: [],
    mediaIds: [],
  },
  {
    id: 'I2',
    name: { given: 'Anna', surname: 'Nowak', full: 'Anna Nowak' },
    alternateNames: [{ given: 'Anna', surname: 'Zielińska', full: 'Anna Zielińska' }],
    sex: 'F',
    birth: { date: { year: 1915, month: 3, day: 8 }, place: 'Kraków, Poland' },
    death: { date: { year: 1998 }, place: 'Gdańsk, Poland' },
    famc: [],
    fams: [],
    mediaIds: [],
  },
  {
    id: 'I3',
    name: { given: 'Piotr', surname: 'Kowalski', full: 'Piotr Kowalski' },
    sex: 'M',
    birth: { date: { year: 1860, qualifier: 'about' }, place: 'Poznań, Poland' },
    famc: [],
    fams: [],
    mediaIds: [],
  },
  {
    id: 'I4',
    name: { given: 'Maria', surname: 'Adamczyk', full: 'Maria Adamczyk' },
    sex: 'F',
    famc: [],
    fams: [],
    mediaIds: [],
  },
  {
    id: 'I5',
    name: { full: 'Alex Rivera' },
    sex: 'X',
    birth: { date: { year: 1995, month: 7, day: 21 }, place: 'Madrid, Spain' },
    famc: [],
    fams: [],
    mediaIds: [],
  },
];

describe('format helpers', () => {
  it('normalizes diacritics including Polish ł', () => {
    expect(normalizeSearchText('Łódź, Kraków, Żółć')).toBe('lodz, krakow, zolc');
  });

  it('extracts name parts from structured or full-only names', () => {
    expect(extractNameParts(SAMPLE_PEOPLE[0]!)).toEqual({
      firstName: 'Jan',
      lastName: 'Kowalski',
      fullName: 'Jan Kowalski',
    });
    expect(extractNameParts(SAMPLE_PEOPLE[4]!)).toEqual({
      firstName: 'Alex',
      lastName: 'Rivera',
      fullName: 'Alex Rivera',
    });
  });

  it('computes numeric date sort keys and localized dates', () => {
    expect(dateSortKey({ year: 1890, month: 5, day: 14 })).toBe(18900514);
    expect(dateSortKey({ year: 1860 })).toBe(18600000);
    expect(dateSortKey(undefined)).toBeNull();
    expect(formatDate({ year: 1860, qualifier: 'about' }, 'en')).toBe('abt. 1860');
    expect(formatDate({ year: 1860, qualifier: 'about' }, 'pl')).toBe('ok. 1860');
  });
});

describe('unified search & filtering', () => {
  const rows = buildPersonRows(SAMPLE_PEOPLE, 'en');

  it('filters by name, date, and place in the same query box', () => {
    expect(rows.filter((r) => matchesQuery(r, 'kowalski')).map((r) => r.id)).toEqual(['I1', 'I3']);
    expect(rows.filter((r) => matchesQuery(r, 'kowalski lodz')).map((r) => r.id)).toEqual(['I1']);
    expect(rows.filter((r) => matchesQuery(r, 'kowalski 1890 warszawa')).map((r) => r.id)).toEqual([
      'I1',
    ]);
    expect(rows.filter((r) => matchesQuery(r, 'zielinska')).map((r) => r.id)).toEqual(['I2']);
    expect(rows.filter((r) => matchesQuery(r, '1998 gdansk')).map((r) => r.id)).toEqual(['I2']);
  });

  it('supports year range filtering', () => {
    expect(rows.filter((r) => matchesQuery(r, '1850-1900')).map((r) => r.id)).toEqual(['I1', 'I3']);
    expect(rows.filter((r) => matchesQuery(r, '1990..2000')).map((r) => r.id)).toEqual([
      'I2',
      'I5',
    ]);
  });
});

describe('sorting', () => {
  const rows = buildPersonRows(SAMPLE_PEOPLE, 'en');

  it('sorts by last name ascending and descending', () => {
    expect(sortPersonRows(rows, 'lastName', 'asc', 'en').map((r) => r.id)).toEqual([
      'I4', // Adamczyk
      'I1', // Kowalski, Jan
      'I3', // Kowalski, Piotr
      'I2', // Nowak
      'I5', // Rivera
    ]);
    expect(sortPersonRows(rows, 'lastName', 'desc', 'en').map((r) => r.id)).toEqual([
      'I5', // Rivera
      'I2', // Nowak
      'I1', // Kowalski, Jan
      'I3', // Kowalski, Piotr
      'I4', // Adamczyk
    ]);
  });

  it('sorts by first name ascending and descending', () => {
    expect(sortPersonRows(rows, 'firstName', 'asc', 'en').map((r) => r.id)).toEqual([
      'I5', // Alex
      'I2', // Anna
      'I1', // Jan
      'I4', // Maria
      'I3', // Piotr
    ]);
    expect(sortPersonRows(rows, 'firstName', 'desc', 'en').map((r) => r.id)).toEqual([
      'I3', // Piotr
      'I4', // Maria
      'I1', // Jan
      'I2', // Anna
      'I5', // Alex
    ]);
  });

  it('sorts by birth date with missing dates always at the end', () => {
    expect(sortPersonRows(rows, 'birthDate', 'asc', 'en').map((r) => r.id)).toEqual([
      'I3', // 1860
      'I1', // 1890
      'I2', // 1915
      'I5', // 1995
      'I4', // missing birth date
    ]);
    expect(sortPersonRows(rows, 'birthDate', 'desc', 'en').map((r) => r.id)).toEqual([
      'I5', // 1995
      'I2', // 1915
      'I1', // 1890
      'I3', // 1860
      'I4', // missing birth date stays at bottom
    ]);
  });
});

describe('selected person always visible even when excluded by filter', () => {
  const rows = buildPersonRows(SAMPLE_PEOPLE, 'en');

  it('returns selectedIndex and no pinnedSelectedRow when selected matches filter', () => {
    const view = computeListView(rows, {
      query: 'kowalski',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
      selectedPersonId: 'I1',
    });
    expect(view.rows.map((r) => r.id)).toEqual(['I1', 'I3']);
    expect(view.selectedIndex).toBe(0);
    expect(view.pinnedSelectedRow).toBeNull();
  });

  it('returns pinnedSelectedRow when selected person is excluded by active filter', () => {
    const view = computeListView(rows, {
      query: 'madrid',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
      selectedPersonId: 'I1',
    });
    expect(view.rows.map((r) => r.id)).toEqual(['I5']);
    expect(view.selectedIndex).toBe(-1);
    expect(view.pinnedSelectedRow?.id).toBe('I1');
    expect(view.matchedCount).toBe(1);
    expect(view.totalCount).toBe(5);
  });

  it('still pins selected person when filter matches zero people', () => {
    const view = computeListView(rows, {
      query: 'nonexistent-place-xyz',
      sortBy: 'lastName',
      sortDirection: 'asc',
      locale: 'en',
      selectedPersonId: 'I2',
    });
    expect(view.rows).toEqual([]);
    expect(view.selectedIndex).toBe(-1);
    expect(view.pinnedSelectedRow?.id).toBe('I2');
  });
});

describe('configurable columns and sex color-coding', () => {
  it('respects column visibility settings and falls back to fullName if all are disabled', () => {
    const s = tr('en');
    expect(getVisibleColumns(DEFAULT_SETTINGS, s).map((c) => c.id)).toEqual([
      'lastName',
      'firstName',
      'birthDate',
      'birthPlace',
      'deathDate',
      'deathPlace',
    ]);

    expect(
      getVisibleColumns(
        {
          showLastName: false,
          showFirstName: false,
          showBirthDate: false,
          showBirthPlace: false,
          showDeathDate: false,
          showDeathPlace: false,
        },
        s,
      ).map((c) => c.id),
    ).toEqual(['fullName']);
  });

  it('resolves configurable sex colors and disables them when colorBySex is false', () => {
    expect(resolveSexColor('M', { ...DEFAULT_SETTINGS, maleColor: '#112233' })).toBe('#112233');
    expect(resolveSexColor('F', { ...DEFAULT_SETTINGS, femaleColor: '#abcdef' })).toBe('#abcdef');
    expect(resolveSexColor('M', { ...DEFAULT_SETTINGS, colorBySex: false })).toBeNull();
  });
});
