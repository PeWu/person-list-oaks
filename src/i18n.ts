/**
 * Localized UI messages for `person-list-oaks` (English & Polish).
 */

export interface PersonListStrings {
  title: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearch: string;
  matchCount: (matched: number, total: number) => string;
  totalCount: (total: number) => string;
  colLastName: string;
  colFirstName: string;
  colBirthDate: string;
  colBirthPlace: string;
  colDeathDate: string;
  colDeathPlace: string;
  colNameFallback: string;
  colActions: string;
  unnamedPerson: string;
  currentRootBadge: string;
  currentRootTitle: string;
  outsideFilterBadge: string;
  outsideFilterTitle: string;
  setRootAction: string;
  noPeople: string;
  noMatches: string;
  loadError: string;
  partialNotice: string;
  dismissNotice: string;
  sortAscTitle: (col: string) => string;
  sortDescTitle: (col: string) => string;
  sectionColumns: string;
  sectionAppearance: string;
  fieldColorBySex: string;
  qualAbout: string;
  qualBefore: string;
  qualAfter: string;
  qualAnd: string;
  monthsShort: readonly string[];
  printSubtitle: (matched: number, total: number, query: string) => string;
}

const EN: PersonListStrings = {
  title: 'Person List',
  searchPlaceholder: 'Filter by name, date, or place…',
  searchAriaLabel: 'Filter people by name, date, or place',
  clearSearch: 'Clear filter',
  matchCount: (matched, total) => `${matched} of ${total}`,
  totalCount: (total) => (total === 1 ? '1 person' : `${total} people`),
  colLastName: 'Last name',
  colFirstName: 'First name',
  colBirthDate: 'Birth date',
  colBirthPlace: 'Birth place',
  colDeathDate: 'Death date',
  colDeathPlace: 'Death place',
  colNameFallback: 'Name',
  colActions: 'Actions',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Root',
  currentRootTitle: 'Current root person in the chart',
  outsideFilterBadge: 'Not in filter',
  outsideFilterTitle: 'Currently selected person does not match the active filter',
  setRootAction: 'Show chart for this person',
  noPeople: 'No people to display.',
  noMatches: 'No people match your filter.',
  loadError: 'Could not load people from this data source.',
  partialNotice: 'Showing loaded profiles only (partial dataset).',
  dismissNotice: 'Dismiss',
  sortAscTitle: (col) => `Sort by ${col} (ascending)`,
  sortDescTitle: (col) => `Sort by ${col} (descending)`,
  sectionColumns: 'Columns',
  sectionAppearance: 'Appearance',
  fieldColorBySex: 'Color-code by sex',
  qualAbout: 'abt',
  qualBefore: 'bef',
  qualAfter: 'aft',
  qualAnd: '–',
  monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  printSubtitle: (matched, total, query) =>
    query
      ? `Showing ${matched} of ${total} people matching “${query}”`
      : `${total} ${total === 1 ? 'person' : 'people'}`,
};

const PL: PersonListStrings = {
  title: 'Lista osób',
  searchPlaceholder: 'Filtruj po nazwisku, imieniu, dacie lub miejscu…',
  searchAriaLabel: 'Filtruj osoby po nazwisku, imieniu, dacie lub miejscu',
  clearSearch: 'Wyczyść filtr',
  matchCount: (matched, total) => `${matched} z ${total}`,
  totalCount: (total) => {
    if (total === 1) return '1 osoba';
    const mod10 = total % 10;
    const mod100 = total % 100;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${total} osoby`;
    return `${total} osób`;
  },
  colLastName: 'Nazwisko',
  colFirstName: 'Imię',
  colBirthDate: 'Data ur.',
  colBirthPlace: 'Miejsce ur.',
  colDeathDate: 'Data zm.',
  colDeathPlace: 'Miejsce zm.',
  colNameFallback: 'Osoba',
  colActions: 'Akcje',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Główna',
  currentRootTitle: 'Aktualna osoba główna na wykresie',
  outsideFilterBadge: 'Poza filtrem',
  outsideFilterTitle: 'Aktualnie wybrana osoba nie pasuje do aktywnego filtra',
  setRootAction: 'Ustaw jako osobę główną',
  noPeople: 'Brak osób do wyświetlenia.',
  noMatches: 'Brak osób pasujących do filtra.',
  loadError: 'Nie udało się wczytać listy osób z tego źródła danych.',
  partialNotice: 'Pokazano tylko wczytane profile (częściowy zestaw danych).',
  dismissNotice: 'Zamknij',
  sortAscTitle: (col) => `Sortuj według: ${col} (rosnąco)`,
  sortDescTitle: (col) => `Sortuj według: ${col} (malejąco)`,
  sectionColumns: 'Kolumny',
  sectionAppearance: 'Wygląd',
  fieldColorBySex: 'Koloruj według płci',
  qualAbout: 'ok.',
  qualBefore: 'przed',
  qualAfter: 'po',
  qualAnd: '–',
  monthsShort: ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'],
  printSubtitle: (matched, total, query) =>
    query ? `Pokazano ${matched} z ${total} osób dla filtra „${query}”` : `Liczba osób: ${total}`,
};

/** Returns localized UI strings for the given BCP-47 locale tag. */
export function tr(locale: string): PersonListStrings {
  return locale.toLowerCase().startsWith('pl') ? PL : EN;
}
