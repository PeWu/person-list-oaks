import type { PersonListStrings } from '../i18n';

export const sv: PersonListStrings = {
  title: 'Personlista',
  searchPlaceholder: 'Filtrera efter namn, datum eller plats…',
  searchAriaLabel: 'Filtrera personer efter namn, datum eller plats',
  clearSearch: 'Rensa filter',
  matchCount: (matched, total) => `${matched} av ${total}`,
  totalCount: (total) => (total === 1 ? '1 person' : `${total} personer`),
  colLastName: 'Efternamn',
  colFirstName: 'Förnamn',
  colBirthDate: 'Födelsedatum',
  colBirthPlace: 'Födelseplats',
  colDeathDate: 'Dödsdatum',
  colDeathPlace: 'Dödsplats',
  colNameFallback: 'Namn',
  colActions: 'Åtgärder',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Start',
  currentRootTitle: 'Nuvarande startperson i diagrammet',
  outsideFilterBadge: 'Utanför filter',
  outsideFilterTitle: 'Den valda personen matchar inte det aktiva filtret',
  setRootAction: 'Visa diagram för denna person',
  noPeople: 'Inga personer att visa.',
  noMatches: 'Inga personer matchar filtret.',
  loading: 'Läser in personer…',
  loadError: 'Kunde inte läsa in personer från denna datakälla.',
  partialNotice: 'Visar endast inlästa profiler (partiell datamängd).',
  dismissNotice: 'Stäng',
  sortAscTitle: (col) => `Sortera efter ${col} (stigande)`,
  sortDescTitle: (col) => `Sortera efter ${col} (fallande)`,
  sectionColumns: 'Kolumner',
  sectionAppearance: 'Utseende',
  fieldColorBySex: 'Färgkoda efter kön',
  printSubtitle: (matched, total, query) =>
    query
      ? `Visar ${matched} av ${total} personer som matchar ”${query}”`
      : total === 1
        ? '1 person'
        : `${total} personer`,
};
