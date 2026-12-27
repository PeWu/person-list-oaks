import type { PersonListStrings } from '../i18n';

export const pt: PersonListStrings = {
  title: 'Lista de pessoas',
  searchPlaceholder: 'Filtrar por nome, data ou local…',
  searchAriaLabel: 'Filtrar pessoas por nome, data ou local',
  clearSearch: 'Limpar filtro',
  matchCount: (matched, total) => `${matched} de ${total}`,
  totalCount: (total) => (total === 1 ? '1 pessoa' : `${total} pessoas`),
  colLastName: 'Sobrenome',
  colFirstName: 'Nome',
  colBirthDate: 'Data nasc.',
  colBirthPlace: 'Local nasc.',
  colDeathDate: 'Data falec.',
  colDeathPlace: 'Local falec.',
  colNameFallback: 'Nome',
  colActions: 'Ações',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Raiz',
  currentRootTitle: 'Pessoa raiz atual no gráfico',
  outsideFilterBadge: 'Fora do filtro',
  outsideFilterTitle: 'A pessoa selecionada atualmente não corresponde ao filtro ativo',
  setRootAction: 'Mostrar gráfico para esta pessoa',
  noPeople: 'Nenhuma pessoa para exibir.',
  noMatches: 'Nenhuma pessoa corresponde ao filtro.',
  loading: 'Carregando pessoas…',
  loadError: 'Não foi possível carregar as pessoas desta fonte de dados.',
  partialNotice: 'Exibindo apenas os perfis carregados (conjunto de dados parcial).',
  dismissNotice: 'Dispensar',
  sortAscTitle: (col) => `Ordenar por ${col} (crescente)`,
  sortDescTitle: (col) => `Ordenar por ${col} (decrescente)`,
  sectionColumns: 'Colunas',
  sectionAppearance: 'Aparência',
  fieldColorBySex: 'Colorir por sexo',
  printSubtitle: (matched, total, query) =>
    query
      ? `Exibindo ${matched} de ${total} pessoas correspondentes a “${query}”`
      : total === 1
        ? '1 pessoa'
        : `${total} pessoas`,
};
