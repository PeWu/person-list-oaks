import type { PersonListStrings } from '../i18n';

function formatUkPeople(total: number): string {
  const mod10 = total % 10;
  const mod100 = total % 100;
  if (mod10 === 1 && mod100 !== 11) return `${total} особа`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${total} особи`;
  return `${total} осіб`;
}

export const uk: PersonListStrings = {
  title: 'Список осіб',
  searchPlaceholder: 'Фільтр за іменем, датою або місцем…',
  searchAriaLabel: 'Фільтрувати осіб за іменем, датою або місцем',
  clearSearch: 'Очистити фільтр',
  matchCount: (matched, total) => `${matched} з ${total}`,
  totalCount: formatUkPeople,
  colLastName: 'Прізвище',
  colFirstName: 'Ім’я',
  colBirthDate: 'Дата нар.',
  colBirthPlace: 'Місце нар.',
  colDeathDate: 'Дата смерті',
  colDeathPlace: 'Місце смерті',
  colNameFallback: 'Особа',
  colActions: 'Дії',
  unnamedPerson: 'Н.Н.',
  currentRootBadge: 'Головна',
  currentRootTitle: 'Поточна головна особа на діаграмі',
  outsideFilterBadge: 'Поза фільтром',
  outsideFilterTitle: 'Поточно вибрана особа не відповідає активному фільтру',
  setRootAction: 'Показати діаграму для цієї особи',
  noPeople: 'Немає осіб для відображення.',
  noMatches: 'Жодна особа не відповідає фільтру.',
  loading: 'Завантаження осіб…',
  loadError: 'Не вдалося завантажити осіб із цього джерела даних.',
  partialNotice: 'Показано лише завантажені профілі (частковий набір даних).',
  dismissNotice: 'Закрити',
  sortAscTitle: (col) => `Сортувати за: ${col} (за зростанням)`,
  sortDescTitle: (col) => `Сортувати за: ${col} (за спаданням)`,
  sectionColumns: 'Стовпці',
  sectionAppearance: 'Вигляд',
  fieldColorBySex: 'Позначати кольором за статтю',
  printSubtitle: (matched, total, query) =>
    query ? `Показано ${matched} з ${total} осіб для фільтра «${query}»` : formatUkPeople(total),
};
