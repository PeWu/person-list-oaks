import type { PersonListStrings } from '../i18n';

export const pl: PersonListStrings = {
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
  colDeathDate: 'Data śmierci',
  colDeathPlace: 'Miejsce śmierci',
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
  loading: 'Wczytywanie osób…',
  loadError: 'Nie udało się wczytać listy osób z tego źródła danych.',
  partialNotice: 'Pokazano tylko wczytane profile (częściowy zestaw danych).',
  dismissNotice: 'Zamknij',
  sortAscTitle: (col) => `Sortuj według: ${col} (rosnąco)`,
  sortDescTitle: (col) => `Sortuj według: ${col} (malejąco)`,
  sectionColumns: 'Kolumny',
  sectionAppearance: 'Wygląd',
  fieldColorBySex: 'Koloruj według płci',
  printSubtitle: (matched, total, query) =>
    query ? `Pokazano ${matched} z ${total} osób dla filtra „${query}”` : `Liczba osób: ${total}`,
};
