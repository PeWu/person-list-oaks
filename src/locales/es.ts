import type { PersonListStrings } from '../i18n';

export const es: PersonListStrings = {
  title: 'Lista de personas',
  searchPlaceholder: 'Filtrar por nombre, fecha o lugar…',
  searchAriaLabel: 'Filtrar personas por nombre, fecha o lugar',
  clearSearch: 'Borrar filtro',
  matchCount: (matched, total) => `${matched} de ${total}`,
  totalCount: (total) => (total === 1 ? '1 persona' : `${total} personas`),
  colLastName: 'Apellido',
  colFirstName: 'Nombre',
  colBirthDate: 'Fecha nac.',
  colBirthPlace: 'Lugar nac.',
  colDeathDate: 'Fecha def.',
  colDeathPlace: 'Lugar def.',
  colNameFallback: 'Nombre',
  colActions: 'Acciones',
  unnamedPerson: 'N.N.',
  currentRootBadge: 'Raíz',
  currentRootTitle: 'Persona raíz actual en el gráfico',
  outsideFilterBadge: 'Fuera del filtro',
  outsideFilterTitle: 'La persona seleccionada actualmente no coincide con el filtro activo',
  setRootAction: 'Mostrar gráfico para esta persona',
  noPeople: 'No hay personas para mostrar.',
  noMatches: 'Ninguna persona coincide con el filtro.',
  loading: 'Cargando personas…',
  loadError: 'No se pudieron cargar las personas desde esta fuente de datos.',
  partialNotice: 'Mostrando solo los perfiles cargados (conjunto de datos parcial).',
  dismissNotice: 'Descartar',
  sortAscTitle: (col) => `Ordenar por ${col} (ascendente)`,
  sortDescTitle: (col) => `Ordenar por ${col} (descendente)`,
  sectionColumns: 'Columnas',
  sectionAppearance: 'Apariencia',
  fieldColorBySex: 'Colorear por sexo',
  printSubtitle: (matched, total, query) =>
    query
      ? `Mostrando ${matched} de ${total} personas que coinciden con «${query}»`
      : total === 1
        ? '1 persona'
        : `${total} personas`,
};
