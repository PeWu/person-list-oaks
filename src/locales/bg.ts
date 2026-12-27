import type { PersonListStrings } from '../i18n';

export const bg: PersonListStrings = {
  title: 'Списък на лицата',
  searchPlaceholder: 'Филтриране по име, дата или място…',
  searchAriaLabel: 'Филтриране на лица по име, дата или място',
  clearSearch: 'Изчистване на филтъра',
  matchCount: (matched, total) => `${matched} от ${total}`,
  totalCount: (total) => (total === 1 ? '1 човек' : `${total} души`),
  colLastName: 'Фамилия',
  colFirstName: 'Име',
  colBirthDate: 'Дата на раждане',
  colBirthPlace: 'Място на раждане',
  colDeathDate: 'Дата на смърт',
  colDeathPlace: 'Място на смърт',
  colNameFallback: 'Име',
  colActions: 'Действия',
  unnamedPerson: 'Неизвестно',
  currentRootBadge: 'Основно',
  currentRootTitle: 'Текущо основно лице в диаграмата',
  outsideFilterBadge: 'Извън филтъра',
  outsideFilterTitle: 'Текущо избраното лице не отговаря на активния филтър',
  setRootAction: 'Показване на диаграма за това лице',
  noPeople: 'Няма лица за показване.',
  noMatches: 'Няма лица, отговарящи на филтъра.',
  loading: 'Зареждане на лица…',
  loadError: 'Неуспешно зареждане на лица от този източник на данни.',
  partialNotice: 'Показани са само заредените профили (частичен набор от данни).',
  dismissNotice: 'Затваряне',
  sortAscTitle: (col) => `Сортиране по ${col} (възходящо)`,
  sortDescTitle: (col) => `Сортиране по ${col} (низходящо)`,
  sectionColumns: 'Колони',
  sectionAppearance: 'Изглед',
  fieldColorBySex: 'Оцветяване по пол',
  printSubtitle: (matched, total, query) =>
    query
      ? `Показани ${matched} от ${total} души за „${query}“`
      : total === 1
        ? '1 човек'
        : `${total} души`,
};
