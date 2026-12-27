import type { PersonListStrings } from '../i18n';

export const nl: PersonListStrings = {
  title: 'Personenlijst',
  searchPlaceholder: 'Filter op naam, datum of plaats…',
  searchAriaLabel: 'Filter personen op naam, datum of plaats',
  clearSearch: 'Filter wissen',
  matchCount: (matched, total) => `${matched} van ${total}`,
  totalCount: (total) => (total === 1 ? '1 persoon' : `${total} personen`),
  colLastName: 'Achternaam',
  colFirstName: 'Voornaam',
  colBirthDate: 'Geboortedatum',
  colBirthPlace: 'Geboorteplaats',
  colDeathDate: 'Overlijdensdatum',
  colDeathPlace: 'Overlijdensplaats',
  colNameFallback: 'Naam',
  colActions: 'Acties',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Start',
  currentRootTitle: 'Huidige startpersoon in de grafiek',
  outsideFilterBadge: 'Buiten filter',
  outsideFilterTitle: 'De geselecteerde persoon voldoet niet aan het actieve filter',
  setRootAction: 'Grafiek voor deze persoon tonen',
  noPeople: 'Geen personen om weer te geven.',
  noMatches: 'Geen personen komen overeen met het filter.',
  loading: 'Personen laden…',
  loadError: 'Kan geen personen laden uit deze gegevensbron.',
  partialNotice: 'Alleen geladen profielen worden weergegeven (gedeeltelijke dataset).',
  dismissNotice: 'Sluiten',
  sortAscTitle: (col) => `Sorteren op ${col} (oplopend)`,
  sortDescTitle: (col) => `Sorteren op ${col} (aflopend)`,
  sectionColumns: 'Kolommen',
  sectionAppearance: 'Weergave',
  fieldColorBySex: 'Kleurcoderen op geslacht',
  printSubtitle: (matched, total, query) =>
    query
      ? `${matched} van ${total} personen voor “${query}”`
      : total === 1
        ? '1 persoon'
        : `${total} personen`,
};
