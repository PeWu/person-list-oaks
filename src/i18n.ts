/**
 * Localized UI messages for `person-list-oaks` (15 languages).
 */

import { bg } from './locales/bg';
import { cs } from './locales/cs';
import { de } from './locales/de';
import { en } from './locales/en';
import { es } from './locales/es';
import { fi } from './locales/fi';
import { fr } from './locales/fr';
import { hu } from './locales/hu';
import { it } from './locales/it';
import { nl } from './locales/nl';
import { pl } from './locales/pl';
import { pt } from './locales/pt';
import { ru } from './locales/ru';
import { sv } from './locales/sv';
import { uk } from './locales/uk';

export interface PersonListStrings {
  title: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearch: string;
  matchCount: (matched: number, total: number) => string;
  totalCount: (total: number) => string;
  colLastName: string;
  colFirstName: string;
  colBirthDate: string;
  colBirthPlace: string;
  colDeathDate: string;
  colDeathPlace: string;
  colNameFallback: string;
  colActions: string;
  unnamedPerson: string;
  currentRootBadge: string;
  currentRootTitle: string;
  outsideFilterBadge: string;
  outsideFilterTitle: string;
  setRootAction: string;
  noPeople: string;
  noMatches: string;
  loading: string;
  loadError: string;
  partialNotice: string;
  dismissNotice: string;
  sortAscTitle: (col: string) => string;
  sortDescTitle: (col: string) => string;
  sectionColumns: string;
  sectionAppearance: string;
  fieldColorBySex: string;
  printSubtitle: (matched: number, total: number, query: string) => string;
}

export const SUPPORTED_LOCALES = [
  'bg',
  'cs',
  'de',
  'en',
  'es',
  'fi',
  'fr',
  'hu',
  'it',
  'nl',
  'pl',
  'pt',
  'ru',
  'sv',
  'uk',
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];

const MESSAGES: Record<SupportedLocale, PersonListStrings> = {
  bg,
  cs,
  de,
  en,
  es,
  fi,
  fr,
  hu,
  it,
  nl,
  pl,
  pt,
  ru,
  sv,
  uk,
};

/** Resolves a BCP-47 or POSIX locale tag to its supported primary language subtag. */
export function resolveLocale(locale?: string): SupportedLocale {
  const primary = locale
    ?.trim()
    .split(/[-_.@]/)[0]
    ?.toLowerCase();
  if (primary && Object.prototype.hasOwnProperty.call(MESSAGES, primary)) {
    return primary as SupportedLocale;
  }
  return 'en';
}

/** Returns localized UI strings for the given BCP-47 locale tag. */
export function tr(locale?: string): PersonListStrings {
  return MESSAGES[resolveLocale(locale)];
}
