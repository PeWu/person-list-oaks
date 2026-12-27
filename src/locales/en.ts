import type { PersonListStrings } from '../i18n';

export const en: PersonListStrings = {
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
  loading: 'Loading people…',
  loadError: 'Could not load people from this data source.',
  partialNotice: 'Showing loaded profiles only (partial dataset).',
  dismissNotice: 'Dismiss',
  sortAscTitle: (col) => `Sort by ${col} (ascending)`,
  sortDescTitle: (col) => `Sort by ${col} (descending)`,
  sectionColumns: 'Columns',
  sectionAppearance: 'Appearance',
  fieldColorBySex: 'Color-code by sex',
  printSubtitle: (matched, total, query) =>
    query
      ? `Showing ${matched} of ${total} people matching “${query}”`
      : `${total} ${total === 1 ? 'person' : 'people'}`,
};
