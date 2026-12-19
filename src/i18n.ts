/**
 * Localization strings (EN/PL), default settings, and OAKS settings schema
 * for the Person List plugin.
 */

import type { SettingsSchema, SettingsValues } from '@oaksjs/plugin';

export type SortField = 'lastName' | 'firstName' | 'birthDate';
export type SortDirection = 'asc' | 'desc';
export type SexColorStyle = 'tint' | 'accent';

export const I18N = {
  en: {
    searchPlaceholder: 'Filter by name, date, or place…',
    clearSearch: 'Clear filter',
    sortByLabel: 'Sort by',
    sortAsc: 'Ascending',
    sortDesc: 'Descending',
    toggleSortDir: 'Toggle sort direction',
    colLastName: 'Last name',
    colFirstName: 'First name',
    colName: 'Name',
    colBirthDate: 'Birth date',
    colBirthPlace: 'Birth place',
    colDeathDate: 'Death date',
    colDeathPlace: 'Death place',
    notInFilterBadge: 'Not in filter',
    notInFilterTooltip: 'Selected person does not match the current filter',
    emptyDataset: 'No people to display.',
    noMatches: 'No people match the current filter.',
    unknownName: 'N.N.',
    sexM: 'Male',
    sexF: 'Female',
    sexX: 'Non-binary',
    sexU: 'Unknown',
    partialNotice:
      'Showing loaded people only (online source). Select people in the tree to load more.',
    dismissNotice: 'Dismiss',
    printTitle: 'Person List',
    setRoot: 'Show chart for this person',
    rowTooltip: 'Click to select, double-click or press Enter to show chart for this person',
    countTotal: (n: number) => `${n}`,
    countFiltered: (matched: number, total: number) => `${matched} / ${total}`,
    // Settings schema labels
    appearanceSection: 'Appearance',
    columnsSection: 'Columns',
    colorsSection: 'Sex colors',
    settingShowLastName: 'Last name',
    settingShowFirstName: 'First name',
    settingShowBirthDate: 'Birth date',
    settingShowBirthPlace: 'Birth place',
    settingShowDeathDate: 'Death date',
    settingShowDeathPlace: 'Death place',
    settingSortBy: 'Sort by',
    settingSortDirection: 'Sort direction',
    settingColorBySex: 'Color-code by sex',
    settingSexColorStyle: 'Color style',
    colorStyleTint: 'Row tint & accent bar',
    colorStyleAccent: 'Accent bar only',
    settingMaleColor: 'Male color',
    settingFemaleColor: 'Female color',
    settingOtherColor: 'Non-binary color',
    settingUnknownColor: 'Unknown sex color',
  },
  pl: {
    searchPlaceholder: 'Filtruj po nazwisku, dacie lub miejscu…',
    clearSearch: 'Wyczyść filtr',
    sortByLabel: 'Sortuj według',
    sortAsc: 'Rosnąco',
    sortDesc: 'Malejąco',
    toggleSortDir: 'Zmień kierunek sortowania',
    colLastName: 'Nazwisko',
    colFirstName: 'Imię',
    colName: 'Imię i nazwisko',
    colBirthDate: 'Data ur.',
    colBirthPlace: 'Miejsce ur.',
    colDeathDate: 'Data śm.',
    colDeathPlace: 'Miejsce śm.',
    notInFilterBadge: 'Poza filtrem',
    notInFilterTooltip: 'Wybrana osoba nie pasuje do bieżącego filtra',
    emptyDataset: 'Brak osób do wyświetlenia.',
    noMatches: 'Brak osób pasujących do filtra.',
    unknownName: 'N.N.',
    sexM: 'Mężczyzna',
    sexF: 'Kobieta',
    sexX: 'Osoba niebinarna',
    sexU: 'Nieznana',
    partialNotice:
      'Pokazano tylko wczytane osoby (źródło online). Wybieraj osoby na wykresie, aby wczytać więcej.',
    dismissNotice: 'Zamknij',
    printTitle: 'Lista osób',
    setRoot: 'Ustaw jako osobę główną',
    rowTooltip:
      'Kliknij, aby wybrać; kliknij dwukrotnie lub naciśnij Enter, aby ustawić jako osobę główną',
    countTotal: (n: number) => `${n}`,
    countFiltered: (matched: number, total: number) => `${matched} / ${total}`,
    // Settings schema labels
    appearanceSection: 'Wygląd',
    columnsSection: 'Kolumny',
    colorsSection: 'Kolory płci',
    settingShowLastName: 'Nazwisko',
    settingShowFirstName: 'Imię',
    settingShowBirthDate: 'Data urodzenia',
    settingShowBirthPlace: 'Miejsce urodzenia',
    settingShowDeathDate: 'Data śmierci',
    settingShowDeathPlace: 'Miejsce śmierci',
    settingSortBy: 'Sortuj według',
    settingSortDirection: 'Kierunek sortowania',
    settingColorBySex: 'Koloruj według płci',
    settingSexColorStyle: 'Styl kolorowania',
    colorStyleTint: 'Tło wiersza i pasek',
    colorStyleAccent: 'Tylko pasek boczny',
    settingMaleColor: 'Kolor (mężczyzna)',
    settingFemaleColor: 'Kolor (kobieta)',
    settingOtherColor: 'Kolor (osoba niebinarna)',
    settingUnknownColor: 'Kolor (płeć nieznana)',
  },
} as const;

export type Strings = (typeof I18N)[keyof typeof I18N];

/** Returns localized UI strings for the given BCP-47 locale tag. */
export function tr(locale: string): Strings {
  return locale.startsWith('pl') ? I18N.pl : I18N.en;
}

/** Default plugin settings matching `buildSettingsSchema`. */
export const DEFAULT_SETTINGS: SettingsValues = {
  colorBySex: true,
  sexColorStyle: 'tint',
  showLastName: true,
  showFirstName: true,
  showBirthDate: true,
  showBirthPlace: true,
  showDeathDate: true,
  showDeathPlace: true,
  maleColor: '#3b82f6',
  femaleColor: '#ec4899',
  otherColor: '#8b5cf6',
  unknownColor: '#94a3b8',
};

/** Builds the OAKS settings schema localized for the active shell locale. */
export function buildSettingsSchema(locale: string): SettingsSchema {
  const s = tr(locale);
  return {
    sections: [
      {
        id: 'appearance',
        title: s.appearanceSection,
        fields: [
          { key: 'colorBySex', type: 'boolean', label: s.settingColorBySex, default: true },
          {
            key: 'sexColorStyle',
            type: 'select',
            label: s.settingSexColorStyle,
            default: 'tint',
            options: [
              { value: 'tint', label: s.colorStyleTint },
              { value: 'accent', label: s.colorStyleAccent },
            ],
          },
        ],
      },
      {
        id: 'columns',
        title: s.columnsSection,
        fields: [
          { key: 'showLastName', type: 'boolean', label: s.settingShowLastName, default: true },
          { key: 'showFirstName', type: 'boolean', label: s.settingShowFirstName, default: true },
          { key: 'showBirthDate', type: 'boolean', label: s.settingShowBirthDate, default: true },
          {
            key: 'showBirthPlace',
            type: 'boolean',
            label: s.settingShowBirthPlace,
            default: true,
          },
          { key: 'showDeathDate', type: 'boolean', label: s.settingShowDeathDate, default: true },
          {
            key: 'showDeathPlace',
            type: 'boolean',
            label: s.settingShowDeathPlace,
            default: true,
          },
        ],
      },
      {
        id: 'colors',
        title: s.colorsSection,
        fields: [
          { key: 'maleColor', type: 'color', label: s.settingMaleColor, default: '#3b82f6' },
          { key: 'femaleColor', type: 'color', label: s.settingFemaleColor, default: '#ec4899' },
          { key: 'otherColor', type: 'color', label: s.settingOtherColor, default: '#8b5cf6' },
          { key: 'unknownColor', type: 'color', label: s.settingUnknownColor, default: '#94a3b8' },
        ],
      },
    ],
  };
}
