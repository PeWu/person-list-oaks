import type { PersonListStrings } from '../i18n';

export const fi: PersonListStrings = {
  title: 'Henkilöluettelo',
  searchPlaceholder: 'Suodata nimen, päivämäärän tai paikan mukaan…',
  searchAriaLabel: 'Suodata henkilöitä nimen, päivämäärän tai paikan mukaan',
  clearSearch: 'Tyhjennä suodatin',
  matchCount: (matched, total) => `${matched} / ${total}`,
  totalCount: (total) => (total === 1 ? '1 henkilö' : `${total} henkilöä`),
  colLastName: 'Sukunimi',
  colFirstName: 'Etunimi',
  colBirthDate: 'Syntymäaika',
  colBirthPlace: 'Syntymäpaikka',
  colDeathDate: 'Kuolinaika',
  colDeathPlace: 'Kuolinpaikka',
  colNameFallback: 'Nimi',
  colActions: 'Toiminnot',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Päähenkilö',
  currentRootTitle: 'Kaavion nykyinen päähenkilö',
  outsideFilterBadge: 'Ei suodattimessa',
  outsideFilterTitle: 'Valittu henkilö ei vastaa aktiivista suodatinta',
  setRootAction: 'Näytä kaavio tälle henkilölle',
  noPeople: 'Ei näytettäviä henkilöitä.',
  noMatches: 'Yksikään henkilö ei vastaa suodatinta.',
  loading: 'Ladataan henkilöitä…',
  loadError: 'Henkilöitä ei voitu ladata tästä tietolähteestä.',
  partialNotice: 'Näytetään vain ladatut profiilit (osittainen aineisto).',
  dismissNotice: 'Sulje',
  sortAscTitle: (col) => `Lajittele sarakkeen ${col} mukaan (nouseva)`,
  sortDescTitle: (col) => `Lajittele sarakkeen ${col} mukaan (laskeva)`,
  sectionColumns: 'Sarakkeet',
  sectionAppearance: 'Ulkoasu',
  fieldColorBySex: 'Värikoodaa sukupuolen mukaan',
  printSubtitle: (matched, total, query) =>
    query
      ? `Näytetään ${matched} / ${total} henkilöä haulla ”${query}”`
      : total === 1
        ? '1 henkilö'
        : `${total} henkilöä`,
};
