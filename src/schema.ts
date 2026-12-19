/**
 * OAKS host settings schema and option resolution for `person-list-oaks`.
 */

import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';
import { tr } from './i18n';
import type { PersonListOptions, SortDirection, SortField } from './types';

/** Default plugin settings values matching `buildSettingsSchema`. */
export const DEFAULT_SETTINGS: SettingsValues = {
  sortBy: 'lastName',
  sortDirection: 'asc',
  showLastName: true,
  showFirstName: true,
  showBirthDate: true,
  showBirthPlace: true,
  showDeathDate: true,
  showDeathPlace: false,
  colorBySex: true,
};

/** Builds the localized OAKS host settings schema for the Person List plugin. */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const s = tr(locale);
  return {
    sections: [
      {
        id: 'columns',
        title: s.sectionColumns,
        fields: [
          {
            key: 'showBirthPlace',
            type: 'boolean',
            label: s.colBirthPlace,
            default: true,
          },
          {
            key: 'showDeathPlace',
            type: 'boolean',
            label: s.colDeathPlace,
            default: false,
          },
          {
            key: 'showBirthDate',
            type: 'boolean',
            label: s.colBirthDate,
            default: true,
          },
          {
            key: 'showDeathDate',
            type: 'boolean',
            label: s.colDeathDate,
            default: true,
          },
          {
            key: 'showLastName',
            type: 'boolean',
            label: s.colLastName,
            default: true,
          },
          {
            key: 'showFirstName',
            type: 'boolean',
            label: s.colFirstName,
            default: true,
          },
        ],
      },
      {
        id: 'appearance',
        title: s.sectionAppearance,
        fields: [
          {
            key: 'colorBySex',
            type: 'boolean',
            label: s.fieldColorBySex,
            default: true,
          },
        ],
      },
      {
        id: 'sort',
        title: s.sectionSort,
        fields: [
          {
            key: 'sortBy',
            type: 'select',
            label: s.fieldSortBy,
            options: [
              { value: 'lastName', label: s.colLastName },
              { value: 'firstName', label: s.colFirstName },
              { value: 'birthDate', label: s.colBirthDate },
            ],
            default: 'lastName',
          },
          {
            key: 'sortDirection',
            type: 'select',
            label: s.fieldSortDirection,
            options: [
              { value: 'asc', label: s.sortAsc },
              { value: 'desc', label: s.sortDesc },
            ],
            default: 'asc',
          },
        ],
      },
    ],
  };
}

/** Validates and normalizes a sort field value from settings. */
export function parseSortField(value: unknown): SortField {
  if (value === 'firstName' || value === 'birthDate' || value === 'lastName') {
    return value;
  }
  return 'lastName';
}

/** Validates and normalizes a sort direction value from settings. */
export function parseSortDirection(value: unknown): SortDirection {
  return value === 'desc' ? 'desc' : 'asc';
}

/** Resolves typed display options from raw OAKS settings values and optional local header overrides. */
export function resolveOptions(
  settings: SettingsValues,
  sortOverride?: { sortBy: SortField; sortDirection: SortDirection } | null,
): PersonListOptions {
  return {
    sortBy: sortOverride?.sortBy ?? parseSortField(settings.sortBy),
    sortDirection: sortOverride?.sortDirection ?? parseSortDirection(settings.sortDirection),
    columns: {
      lastName: Boolean(settings.showLastName ?? true),
      firstName: Boolean(settings.showFirstName ?? true),
      birthDate: Boolean(settings.showBirthDate ?? true),
      birthPlace: Boolean(settings.showBirthPlace ?? true),
      deathDate: Boolean(settings.showDeathDate ?? true),
      deathPlace: Boolean(settings.showDeathPlace ?? false),
    },
    colorBySex: Boolean(settings.colorBySex ?? true),
  };
}
