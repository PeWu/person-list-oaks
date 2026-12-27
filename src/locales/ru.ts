import type { PersonListStrings } from '../i18n';

function formatRuPeople(total: number): string {
  const mod10 = total % 10;
  const mod100 = total % 100;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) {
    return `${total} человека`;
  }
  return `${total} человек`;
}

export const ru: PersonListStrings = {
  title: 'Список людей',
  searchPlaceholder: 'Фильтр по имени, дате или месту…',
  searchAriaLabel: 'Фильтровать людей по имени, дате или месту',
  clearSearch: 'Очистить фильтр',
  matchCount: (matched, total) => `${matched} из ${total}`,
  totalCount: formatRuPeople,
  colLastName: 'Фамилия',
  colFirstName: 'Имя',
  colBirthDate: 'Дата рождения',
  colBirthPlace: 'Место рождения',
  colDeathDate: 'Дата смерти',
  colDeathPlace: 'Место смерти',
  colNameFallback: 'Имя',
  colActions: 'Действия',
  unnamedPerson: 'Неизвестно',
  currentRootBadge: 'Главный',
  currentRootTitle: 'Текущий исходный человек на схеме',
  outsideFilterBadge: 'Вне фильтра',
  outsideFilterTitle: 'Выбранный человек не соответствует активному фильтру',
  setRootAction: 'Показать схему для этого человека',
  noPeople: 'Нет людей для отображения.',
  noMatches: 'Никто не соответствует фильтру.',
  loading: 'Загрузка людей…',
  loadError: 'Не удалось загрузить людей из этого источника данных.',
  partialNotice: 'Показаны только загруженные профили (частичный набор данных).',
  dismissNotice: 'Скрыть',
  sortAscTitle: (col) => `Сортировать по: ${col} (по возрастанию)`,
  sortDescTitle: (col) => `Сортировать по: ${col} (по убыванию)`,
  sectionColumns: 'Столбцы',
  sectionAppearance: 'Оформление',
  fieldColorBySex: 'Выделять цветом по полу',
  printSubtitle: (matched, total, query) =>
    query ? `Показано ${matched} из ${total} для запроса «${query}»` : formatRuPeople(total),
};
