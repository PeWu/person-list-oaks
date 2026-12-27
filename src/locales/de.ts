import type { PersonListStrings } from '../i18n';

export const de: PersonListStrings = {
  title: 'Personenliste',
  searchPlaceholder: 'Nach Name, Datum oder Ort filtern…',
  searchAriaLabel: 'Personen nach Name, Datum oder Ort filtern',
  clearSearch: 'Filter löschen',
  matchCount: (matched, total) => `${matched} von ${total}`,
  totalCount: (total) => (total === 1 ? '1 Person' : `${total} Personen`),
  colLastName: 'Nachname',
  colFirstName: 'Vorname',
  colBirthDate: 'Geburtsdatum',
  colBirthPlace: 'Geburtsort',
  colDeathDate: 'Sterbedatum',
  colDeathPlace: 'Sterbeort',
  colNameFallback: 'Name',
  colActions: 'Aktionen',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Start',
  currentRootTitle: 'Aktuelle Ausgangsperson im Diagramm',
  outsideFilterBadge: 'Nicht im Filter',
  outsideFilterTitle: 'Die aktuell ausgewählte Person entspricht nicht dem aktiven Filter',
  setRootAction: 'Diagramm für diese Person anzeigen',
  noPeople: 'Keine Personen zum Anzeigen.',
  noMatches: 'Keine Personen entsprechen dem Filter.',
  loading: 'Personen werden geladen…',
  loadError: 'Personen konnten nicht aus dieser Datenquelle geladen werden.',
  partialNotice: 'Es werden nur geladene Profile angezeigt (unvollständiger Datensatz).',
  dismissNotice: 'Schließen',
  sortAscTitle: (col) => `Nach ${col} sortieren (aufsteigend)`,
  sortDescTitle: (col) => `Nach ${col} sortieren (absteigend)`,
  sectionColumns: 'Spalten',
  sectionAppearance: 'Darstellung',
  fieldColorBySex: 'Nach Geschlecht einfärben',
  printSubtitle: (matched, total, query) =>
    query
      ? `${matched} von ${total} Personen für „${query}“`
      : total === 1
        ? '1 Person'
        : `${total} Personen`,
};
