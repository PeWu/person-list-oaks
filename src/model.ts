/**
 * Data model, unified search/filtering, and sorting logic for Person List.
 */

import type { Sex, SimpleIndividual } from '@oaksjs/plugin';
import {
  dateSortKey,
  extractNameParts,
  extractYears,
  formatDate,
  formatDateSearchTokens,
  normalizeSearchText,
} from './format.js';
import type { SortDirection, SortField } from './i18n.js';

export interface PersonRow {
  id: string;
  person: SimpleIndividual;
  firstName: string;
  lastName: string;
  fullName: string;
  sex: Sex;
  birthDateText: string;
  birthDateKey: number | null;
  birthPlace: string;
  deathDateText: string;
  deathPlace: string;
  /** Pre-normalized searchable haystack covering names, dates, places, and ID. */
  searchText: string;
  /** Distinct years from birth, death, and other events (used for range tokens like `1850-1900`). */
  years: number[];
}

export interface ListViewResult {
  /** Filtered and sorted rows matching the query. */
  rows: PersonRow[];
  /** Index of `selectedPersonId` in `rows`, or `-1` if absent. */
  selectedIndex: number;
  /**
   * Present when `selectedPersonId` exists in the dataset but was excluded by the active filter.
   * Rendered pinned at the top of the list with a "Not in filter" indicator.
   */
  pinnedSelectedRow: PersonRow | null;
  totalCount: number;
  matchedCount: number;
}

/** Builds pre-indexed `PersonRow` records for fast filtering and sorting. */
export function buildPersonRows(individuals: SimpleIndividual[], locale: string): PersonRow[] {
  return individuals.map((person) => {
    const { firstName, lastName, fullName } = extractNameParts(person);
    const birthDateText = formatDate(person.birth?.date, locale);
    const birthPlace = person.birth?.place?.trim() ?? '';
    const deathDateText = formatDate(person.death?.date, locale);
    const deathPlace = person.death?.place?.trim() ?? '';

    const searchParts: string[] = [
      person.id,
      fullName,
      firstName,
      lastName,
      person.name.prefix ?? '',
      person.name.suffix ?? '',
      birthDateText,
      birthPlace,
      deathDateText,
      deathPlace,
      ...formatDateSearchTokens(person.birth?.date),
      ...formatDateSearchTokens(person.death?.date),
    ];

    const yearSet = new Set<number>([
      ...extractYears(person.birth?.date),
      ...extractYears(person.death?.date),
    ]);

    if (person.alternateNames) {
      for (const alt of person.alternateNames) {
        if (alt.full) searchParts.push(alt.full);
        if (alt.given) searchParts.push(alt.given);
        if (alt.surname) searchParts.push(alt.surname);
      }
    }

    if (person.otherEvents) {
      for (const ev of person.otherEvents) {
        if (ev.date) {
          searchParts.push(formatDate(ev.date, locale));
          searchParts.push(...formatDateSearchTokens(ev.date));
          for (const y of extractYears(ev.date)) yearSet.add(y);
        }
        if (ev.place) searchParts.push(ev.place);
      }
    }

    return {
      id: person.id,
      person,
      firstName,
      lastName,
      fullName,
      sex: person.sex,
      birthDateText,
      birthDateKey: dateSortKey(person.birth?.date),
      birthPlace,
      deathDateText,
      deathPlace,
      searchText: normalizeSearchText(searchParts.filter(Boolean).join(' ')),
      years: Array.from(yearSet),
    };
  });
}

const YEAR_RANGE_RE = /^(\d{3,4})(?:-|–|\.\.)(\d{3,4})$/;

/**
 * Returns `true` if `row` matches all whitespace-separated tokens in `query`.
 * Supports name, date, place, and year-range (`1850-1900` / `1850..1900`) tokens in the same box.
 */
export function matchesQuery(row: PersonRow, query: string): boolean {
  const normalized = normalizeSearchText(query);
  if (!normalized) return true;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    if (row.searchText.includes(token)) continue;

    const rangeMatch = token.match(YEAR_RANGE_RE);
    if (rangeMatch) {
      const a = Number(rangeMatch[1]);
      const b = Number(rangeMatch[2]);
      const min = Math.min(a, b);
      const max = Math.max(a, b);
      if (row.years.some((y) => y >= min && y <= max)) continue;
    }

    return false;
  }
  return true;
}

/** Compares two optional strings with empty values always placed at the end. */
function compareOptionalText(a: string, b: string, collator: Intl.Collator, dir: number): number {
  const aEmpty = a.length === 0;
  const bEmpty = b.length === 0;
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;
  return collator.compare(a, b) * dir;
}

/** Compares two optional numeric date keys with missing dates always placed at the end. */
function compareOptionalNumber(a: number | null, b: number | null, dir: number): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return (a - b) * dir;
}

/** Returns a new sorted array of `PersonRow`s according to `sortBy`, `sortDirection`, and `locale`. */
export function sortPersonRows(
  rows: readonly PersonRow[],
  sortBy: SortField,
  sortDirection: SortDirection,
  locale: string,
): PersonRow[] {
  const dir = sortDirection === 'desc' ? -1 : 1;
  const collator = new Intl.Collator(locale, { sensitivity: 'base', numeric: true });

  return [...rows].sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'lastName') {
      cmp =
        compareOptionalText(a.lastName, b.lastName, collator, dir) ||
        compareOptionalText(a.firstName, b.firstName, collator, 1) ||
        compareOptionalNumber(a.birthDateKey, b.birthDateKey, 1);
    } else if (sortBy === 'firstName') {
      cmp =
        compareOptionalText(a.firstName, b.firstName, collator, dir) ||
        compareOptionalText(a.lastName, b.lastName, collator, 1) ||
        compareOptionalNumber(a.birthDateKey, b.birthDateKey, 1);
    } else {
      cmp =
        compareOptionalNumber(a.birthDateKey, b.birthDateKey, dir) ||
        compareOptionalText(a.lastName, b.lastName, collator, 1) ||
        compareOptionalText(a.firstName, b.firstName, collator, 1);
    }
    return cmp || collator.compare(a.id, b.id);
  });
}

/** Computes the filtered/sorted rows, selection index, and out-of-filter pinned selected row. */
export function computeListView(
  allRows: readonly PersonRow[],
  options: {
    query: string;
    sortBy: SortField;
    sortDirection: SortDirection;
    locale: string;
    selectedPersonId: string | null;
  },
): ListViewResult {
  const { query, sortBy, sortDirection, locale, selectedPersonId } = options;
  const hasFilter = normalizeSearchText(query).length > 0;
  const matched = hasFilter ? allRows.filter((r) => matchesQuery(r, query)) : [...allRows];
  const sorted = sortPersonRows(matched, sortBy, sortDirection, locale);

  let selectedIndex = -1;
  let pinnedSelectedRow: PersonRow | null = null;

  if (selectedPersonId) {
    selectedIndex = sorted.findIndex((r) => r.id === selectedPersonId);
    if (selectedIndex === -1) {
      pinnedSelectedRow = allRows.find((r) => r.id === selectedPersonId) ?? null;
    }
  }

  return {
    rows: sorted,
    selectedIndex,
    pinnedSelectedRow,
    totalCount: allRows.length,
    matchedCount: sorted.length,
  };
}
