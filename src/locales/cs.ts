import type { PersonListStrings } from '../i18n';

export const cs: PersonListStrings = {
  title: 'Seznam osob',
  searchPlaceholder: 'Filtrovat podle jména, data nebo místa…',
  searchAriaLabel: 'Filtrovat osoby podle jména, data nebo místa',
  clearSearch: 'Vymazat filtr',
  matchCount: (matched, total) => `${matched} z ${total}`,
  totalCount: (total) => {
    if (total === 1) return '1 osoba';
    if (total >= 2 && total <= 4) return `${total} osoby`;
    return `${total} osob`;
  },
  colLastName: 'Příjmení',
  colFirstName: 'Jméno',
  colBirthDate: 'Datum narození',
  colBirthPlace: 'Místo narození',
  colDeathDate: 'Datum úmrtí',
  colDeathPlace: 'Místo úmrtí',
  colNameFallback: 'Jméno',
  colActions: 'Akce',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Hlavní',
  currentRootTitle: 'Aktuální výchozí osoba v grafu',
  outsideFilterBadge: 'Mimo filtr',
  outsideFilterTitle: 'Aktuálně vybraná osoba neodpovídá aktivnímu filtru',
  setRootAction: 'Zobrazit graf pro tuto osobu',
  noPeople: 'Žádné osoby k zobrazení.',
  noMatches: 'Žádné osoby neodpovídají filtru.',
  loading: 'Načítání osob…',
  loadError: 'Nepodařilo se načíst osoby z tohoto zdroje dat.',
  partialNotice: 'Zobrazeny jsou pouze načtené profily (částečná datová sada).',
  dismissNotice: 'Zavřít',
  sortAscTitle: (col) => `Seřadit podle ${col} (vzestupně)`,
  sortDescTitle: (col) => `Seřadit podle ${col} (sestupně)`,
  sectionColumns: 'Sloupce',
  sectionAppearance: 'Vzhled',
  fieldColorBySex: 'Barevně rozlišit podle pohlaví',
  printSubtitle: (matched, total, query) =>
    query ? `Zobrazeno ${matched} z ${total} osob pro filtr „${query}“` : `Počet osob: ${total}`,
};
