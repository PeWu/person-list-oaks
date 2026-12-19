/**
 * Data normalization, diacritic-insensitive search, filtering, and sorting
 * for `person-list-oaks`.
 */

import type { SimpleData, SimpleDate, SimpleDateParts, SimpleIndividual } from '@oaksjs/plugin';
import type { PersonListStrings } from './i18n';
import type { DisplayList, PersonRow, SortDirection, SortField } from './types';

/** Normalizes text for case- and diacritic-insensitive search (including Polish `ł`/`Ł`). */
export function normalizeSearchText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/ß/g, 'ss')
    .replace(/ø/g, 'o')
    .replace(/æ/g, 'ae')
    .replace(/œ/g, 'oe')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Formats calendar parts (`year`, optional `month` and `day`) for display. */
function formatDateParts(parts: SimpleDateParts, strings: PersonListStrings): string {
  const { year, month, day } = parts;
  if (year === undefined && month === undefined && day === undefined) return '';
  const monthLabel =
    month !== undefined && month >= 1 && month <= 12 ? strings.monthsShort[month - 1] : '';
  if (day !== undefined && monthLabel && year !== undefined) {
    return `${day} ${monthLabel} ${year}`;
  }
  if (monthLabel && year !== undefined) {
    return `${monthLabel} ${year}`;
  }
  if (year !== undefined) {
    return String(year);
  }
  if (day !== undefined && monthLabel) {
    return `${day} ${monthLabel}`;
  }
  return monthLabel;
}

/** Formats a structured or raw `SimpleDate` into a concise human-readable string. */
export function formatDate(date: SimpleDate | undefined, strings: PersonListStrings): string {
  if (!date) return '';
  const start = formatDateParts(date, strings);
  if (!start) return date.raw?.trim() ?? '';

  if ((date.qualifier === 'between' || date.qualifier === 'from_to') && date.end) {
    const end = formatDateParts(date.end, strings);
    if (end) return `${start}${strings.qualAnd}${end}`;
  }
  switch (date.qualifier) {
    case 'about':
    case 'estimated':
    case 'calculated':
      return `${strings.qualAbout} ${start}`;
    case 'before':
      return `${strings.qualBefore} ${start}`;
    case 'after':
      return `${strings.qualAfter} ${start}`;
    default:
      return start;
  }
}

/** Computes a numeric chronological sort key (`YYYYMMDD`) or `null` when no year is known. */
export function dateSortKey(date: SimpleDate | undefined): number | null {
  if (!date) return null;
  if (typeof date.year === 'number' && Number.isFinite(date.year)) {
    const m =
      typeof date.month === 'number' && date.month >= 1 && date.month <= 12 ? date.month : 0;
    const d = typeof date.day === 'number' && date.day >= 1 && date.day <= 31 ? date.day : 0;
    return date.year * 10000 + m * 100 + d;
  }
  if (date.raw) {
    const yearMatch = /\b(\d{3,4})\b/.exec(date.raw);
    if (yearMatch) {
      return Number(yearMatch[1]) * 10000;
    }
  }
  return null;
}

/** Extracts given name and surname from a `SimpleIndividual`, falling back cleanly to `full`. */
function splitName(person: SimpleIndividual): {
  firstName: string;
  lastName: string;
  fullName: string;
} {
  const full = person.name.full?.trim() ?? '';
  let first = person.name.given?.trim() ?? '';
  let last = person.name.surname?.trim() ?? '';
  if (!first && !last && full) {
    const parts = full.split(/\s+/);
    if (parts.length === 1) {
      first = parts[0]!;
    } else {
      last = parts[parts.length - 1]!;
      first = parts.slice(0, -1).join(' ');
    }
  }
  return {
    firstName: first,
    lastName: last,
    fullName: full || [first, last].filter(Boolean).join(' ') || person.id,
  };
}

/** Extracts date tokens (formatted, raw, ISO, and numeric year) for unified search matching. */
function dateSearchTokens(date: SimpleDate | undefined, formatted: string): string[] {
  if (!date) return [];
  const out: string[] = [];
  if (formatted) out.push(formatted);
  if (date.raw) out.push(date.raw);
  if (typeof date.year === 'number' && Number.isFinite(date.year)) {
    out.push(String(date.year));
    if (typeof date.month === 'number' && date.month >= 1 && date.month <= 12) {
      const mm = String(date.month).padStart(2, '0');
      out.push(`${date.year}-${mm}`);
      if (typeof date.day === 'number' && date.day >= 1 && date.day <= 31) {
        const dd = String(date.day).padStart(2, '0');
        out.push(`${date.year}-${mm}-${dd}`);
        out.push(`${dd}.${mm}.${date.year}`);
      }
    }
  }
  if (date.end?.year !== undefined && Number.isFinite(date.end.year)) {
    out.push(String(date.end.year));
  }
  return out;
}

/** Converts a `SimpleIndividual` into a searchable, sortable `PersonRow`. */
export function extractPersonRow(person: SimpleIndividual, strings: PersonListStrings): PersonRow {
  const { firstName, lastName, fullName } = splitName(person);
  const alternateNames = (person.alternateNames ?? [])
    .map((n) => n.full?.trim() || [n.given, n.surname].filter(Boolean).join(' ').trim())
    .filter(Boolean);

  const birthDateText = formatDate(person.birth?.date, strings);
  const deathDateText = formatDate(person.death?.date, strings);
  const birthPlace = person.birth?.place?.trim() ?? '';
  const deathPlace = person.death?.place?.trim() ?? '';

  const haystackParts = [
    firstName,
    lastName,
    fullName,
    ...alternateNames,
    person.id,
    ...dateSearchTokens(person.birth?.date, birthDateText),
    birthPlace,
    ...dateSearchTokens(person.death?.date, deathDateText),
    deathPlace,
  ];

  return {
    id: person.id,
    firstName,
    lastName,
    fullName,
    alternateNames,
    sex: person.sex ?? 'U',
    birthDateText,
    birthSortKey: dateSortKey(person.birth?.date),
    birthPlace,
    deathDateText,
    deathPlace,
    searchHaystack: normalizeSearchText(haystackParts.filter(Boolean).join(' ')),
  };
}

/** Builds `PersonRow[]` from a `SimpleData` snapshot. */
export function buildPersonRows(data: SimpleData, strings: PersonListStrings): PersonRow[] {
  return data.individuals.map((ind) => extractPersonRow(ind, strings));
}

/** Merges multiple `SimpleData` responses by deduplicating individuals and families by ID. */
export function mergeSimpleData(...datasets: SimpleData[]): SimpleData {
  const individuals = new Map<string, SimpleIndividual>();
  const families = new Map<string, SimpleData['families'][number]>();
  for (const ds of datasets) {
    for (const ind of ds.individuals ?? []) {
      const prev = individuals.get(ind.id);
      if (!prev) {
        individuals.set(ind.id, ind);
      } else {
        individuals.set(ind.id, {
          ...prev,
          ...ind,
          birth: ind.birth ?? prev.birth,
          death: ind.death ?? prev.death,
          alternateNames: ind.alternateNames ?? prev.alternateNames,
        });
      }
    }
    for (const fam of ds.families ?? []) {
      families.set(fam.id, fam);
    }
  }
  return {
    individuals: [...individuals.values()],
    families: [...families.values()],
  };
}

/** Returns true when every whitespace-separated token in `query` matches the person row. */
export function matchesQuery(row: PersonRow, rawQuery: string): boolean {
  const normalized = normalizeSearchText(rawQuery);
  if (!normalized) return true;
  const tokens = normalized.split(' ').filter(Boolean);
  return tokens.every((token) => row.searchHaystack.includes(token));
}

/** Compares two optional strings with empty values always pushed to the end. */
function compareOptionalStrings(
  a: string,
  b: string,
  collator: Intl.Collator,
  dir: number,
): number {
  const aEmpty = a.length === 0;
  const bEmpty = b.length === 0;
  if (aEmpty && bEmpty) return 0;
  if (aEmpty) return 1;
  if (bEmpty) return -1;
  return collator.compare(a, b) * dir;
}

/** Compares two optional numeric birth sort keys with unknown dates always pushed to the end. */
function compareOptionalNumbers(a: number | null, b: number | null, dir: number): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return (a - b) * dir;
}

/** Sorts person rows by `lastName`, `firstName`, or `birthDate`, keeping unknowns at the bottom. */
export function sortRows(
  rows: readonly PersonRow[],
  sortBy: SortField,
  sortDirection: SortDirection,
  locale: string,
): PersonRow[] {
  const collator = new Intl.Collator(locale || 'en', { sensitivity: 'base', numeric: true });
  const dir = sortDirection === 'desc' ? -1 : 1;

  return [...rows].sort((a, b) => {
    let cmp = 0;
    if (sortBy === 'lastName') {
      cmp =
        compareOptionalStrings(a.lastName, b.lastName, collator, dir) ||
        compareOptionalStrings(a.firstName, b.firstName, collator, 1) ||
        compareOptionalNumbers(a.birthSortKey, b.birthSortKey, 1);
    } else if (sortBy === 'firstName') {
      cmp =
        compareOptionalStrings(a.firstName, b.firstName, collator, dir) ||
        compareOptionalStrings(a.lastName, b.lastName, collator, 1) ||
        compareOptionalNumbers(a.birthSortKey, b.birthSortKey, 1);
    } else {
      cmp =
        compareOptionalNumbers(a.birthSortKey, b.birthSortKey, dir) ||
        compareOptionalStrings(a.lastName, b.lastName, collator, 1) ||
        compareOptionalStrings(a.firstName, b.firstName, collator, 1);
    }
    return cmp || collator.compare(a.id, b.id);
  });
}

/**
 * Filters pre-sorted rows while ensuring `selectedPersonId` remains visible
 * as `outsideFilterSelected` whenever an active filter excludes them.
 */
export function buildDisplayListFromSorted(params: {
  sortedRows: readonly PersonRow[];
  query: string;
  selectedPersonId: string | null;
}): DisplayList {
  const { sortedRows, query, selectedPersonId } = params;
  const normalized = normalizeSearchText(query);
  const hasFilter = normalized.length > 0;

  let matched: PersonRow[];
  if (!hasFilter) {
    matched = sortedRows as PersonRow[];
  } else {
    const tokens = normalized.split(' ').filter(Boolean);
    matched = [];
    for (let i = 0; i < sortedRows.length; i++) {
      const row = sortedRows[i]!;
      let ok = true;
      for (let t = 0; t < tokens.length; t++) {
        if (!row.searchHaystack.includes(tokens[t]!)) {
          ok = false;
          break;
        }
      }
      if (ok) matched.push(row);
    }
  }

  let outsideFilterSelected: PersonRow | null = null;
  if (hasFilter && selectedPersonId) {
    const isMatched = matched.some((r) => r.id === selectedPersonId);
    if (!isMatched) {
      outsideFilterSelected = sortedRows.find((r) => r.id === selectedPersonId) ?? null;
    }
  }

  return {
    matched,
    outsideFilterSelected,
    totalCount: sortedRows.length,
    hasFilter,
  };
}

/**
 * Sorts and filters all rows while ensuring `selectedPersonId` remains visible
 * as `outsideFilterSelected` whenever an active filter excludes them.
 */
export function buildDisplayList(params: {
  allRows: readonly PersonRow[];
  query: string;
  selectedPersonId: string | null;
  sortBy: SortField;
  sortDirection: SortDirection;
  locale: string;
}): DisplayList {
  const { allRows, query, selectedPersonId, sortBy, sortDirection, locale } = params;
  const sortedRows = sortRows(allRows, sortBy, sortDirection, locale);
  return buildDisplayListFromSorted({ sortedRows, query, selectedPersonId });
}
