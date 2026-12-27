import type { PersonListStrings } from '../i18n';

export const it: PersonListStrings = {
  title: 'Elenco persone',
  searchPlaceholder: 'Filtra per nome, data o luogo…',
  searchAriaLabel: 'Filtra persone per nome, data o luogo',
  clearSearch: 'Cancella filtro',
  matchCount: (matched, total) => `${matched} di ${total}`,
  totalCount: (total) => (total === 1 ? '1 persona' : `${total} persone`),
  colLastName: 'Cognome',
  colFirstName: 'Nome',
  colBirthDate: 'Data di nascita',
  colBirthPlace: 'Luogo di nascita',
  colDeathDate: 'Data di morte',
  colDeathPlace: 'Luogo di morte',
  colNameFallback: 'Nome',
  colActions: 'Azioni',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Radice',
  currentRootTitle: 'Persona radice attuale nel grafico',
  outsideFilterBadge: 'Fuori dal filtro',
  outsideFilterTitle: 'La persona selezionata non corrisponde al filtro attivo',
  setRootAction: 'Mostra il grafico per questa persona',
  noPeople: 'Nessuna persona da mostrare.',
  noMatches: 'Nessuna persona corrisponde al filtro.',
  loading: 'Caricamento persone…',
  loadError: 'Impossibile caricare le persone da questa origine dati.',
  partialNotice: 'Visualizzati solo i profili caricati (set di dati parziale).',
  dismissNotice: 'Chiudi',
  sortAscTitle: (col) => `Ordina per ${col} (crescente)`,
  sortDescTitle: (col) => `Ordina per ${col} (decrescente)`,
  sectionColumns: 'Colonne',
  sectionAppearance: 'Aspetto',
  fieldColorBySex: 'Colora per sesso',
  printSubtitle: (matched, total, query) =>
    query
      ? `${matched} di ${total} persone corrispondenti a «${query}»`
      : total === 1
        ? '1 persona'
        : `${total} persone`,
};
