/**
 * Shared types for the `person-list-oaks` OAKS v1 visualization plugin.
 */

import type { Sex } from '@oaksjs/plugin';

/** Sortable columns supported by the Person List plugin. */
export type SortField = 'lastName' | 'firstName' | 'birthDate';

/** Sort ordering direction. */
export type SortDirection = 'asc' | 'desc';

/** Individually toggleable table column identifiers. */
export type ColumnKey =
  'lastName' | 'firstName' | 'birthDate' | 'birthPlace' | 'deathDate' | 'deathPlace';

/** Resolved plugin configuration derived from OAKS host settings and header interactions. */
export interface PersonListOptions {
  sortBy: SortField;
  sortDirection: SortDirection;
  columns: Record<ColumnKey, boolean>;
  colorBySex: boolean;
}

/** Pre-normalized table row representing one person in the family tree. */
export interface PersonRow {
  id: string;
  firstName: string;
  lastName: string;
  fullName: string;
  alternateNames: string[];
  sex: Sex;
  birthDateText: string;
  birthSortKey: number | null;
  birthPlace: string;
  deathDateText: string;
  deathPlace: string;
  searchHaystack: string;
}

/** Result of filtering and sorting the person list for rendering. */
export interface DisplayList {
  matched: PersonRow[];
  outsideFilterSelected: PersonRow | null;
  totalCount: number;
  hasFilter: boolean;
}
