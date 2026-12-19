/**
 * Text escaping, diacritic-insensitive search normalization,
 * name parsing, and localized genealogical date formatting helpers.
 */

import type { SimpleDate, SimpleDateParts, SimpleIndividual } from '@oaksjs/plugin';

/** Escapes HTML special characters for safe interpolation into markup and attributes. */
export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Normalizes text for case- and diacritic-insensitive search matching.
 * Also folds characters that do not decompose under Unicode NFD (e.g. Polish `ł`, `ø`, `đ`, `ß`).
 */
export function normalizeSearchText(text: string): string {
  return text
    .toLowerCase()
    .replace(/ł/g, 'l')
    .replace(/ø/g, 'o')
    .replace(/đ/g, 'd')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/** Formats a single year/month/day date part using `Intl.DateTimeFormat`, falling back to ISO format. */
function formatDatePart(part: SimpleDateParts, locale: string): string {
  if (part.year && part.month && part.day) {
    try {
      return new Intl.DateTimeFormat(locale, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(Date.UTC(part.year, part.month - 1, part.day)));
    } catch {
      return `${part.year}-${String(part.month).padStart(2, '0')}-${String(part.day).padStart(2, '0')}`;
    }
  }
  if (part.year && part.month) {
    try {
      return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short' }).format(
        new Date(Date.UTC(part.year, part.month - 1, 1)),
      );
    } catch {
      return `${part.year}-${String(part.month).padStart(2, '0')}`;
    }
  }
  return part.year ? String(part.year) : '';
}

/** Formats a genealogical `SimpleDate` (exact, qualified, or range) in the active locale. */
export function formatDate(d: SimpleDate | undefined, locale: string): string {
  if (!d) return '';
  const base = formatDatePart(d, locale);
  if (!base) return d.raw ?? '';
  const pl = locale.startsWith('pl');
  switch (d.qualifier) {
    case 'about':
      return `${pl ? 'ok.' : 'abt.'} ${base}`;
    case 'before':
      return `${pl ? 'przed' : 'bef.'} ${base}`;
    case 'after':
      return `${pl ? 'po' : 'aft.'} ${base}`;
    case 'calculated':
      return `${pl ? 'obl.' : 'cal.'} ${base}`;
    case 'estimated':
      return `${pl ? 'szac.' : 'est.'} ${base}`;
    case 'between':
      return d.end
        ? `${pl ? 'między' : 'bet.'} ${base} ${pl ? 'a' : 'and'} ${formatDatePart(d.end, locale)}`
        : base;
    case 'from_to':
      return d.end ? `${base} – ${formatDatePart(d.end, locale)}` : base;
    default:
      return base;
  }
}

/** Formats a `SimpleDate` into ISO-like tokens (`YYYY`, `YYYY-MM`, `YYYY-MM-DD`) for search indexing. */
export function formatDateSearchTokens(d: SimpleDate | undefined): string[] {
  if (!d) return [];
  const tokens: string[] = [];
  const pushPart = (p: SimpleDateParts) => {
    if (p.year === undefined) return;
    tokens.push(String(p.year));
    if (p.month !== undefined) {
      const mm = String(p.month).padStart(2, '0');
      tokens.push(`${p.year}-${mm}`);
      if (p.day !== undefined) {
        const dd = String(p.day).padStart(2, '0');
        tokens.push(`${p.year}-${mm}-${dd}`);
        tokens.push(`${dd}.${mm}.${p.year}`);
      }
    }
  };
  pushPart(d);
  if (d.end) pushPart(d.end);
  if (d.raw) tokens.push(d.raw);
  return tokens;
}

/** Extracts all numeric years referenced by a `SimpleDate` (for year-range filtering). */
export function extractYears(d: SimpleDate | undefined): number[] {
  if (!d) return [];
  const years = new Set<number>();
  if (typeof d.year === 'number' && Number.isFinite(d.year)) {
    years.add(d.year);
  }
  if (d.end && typeof d.end.year === 'number' && Number.isFinite(d.end.year)) {
    years.add(d.end.year);
  }
  if (d.raw) {
    const matches = d.raw.match(/\b\d{3,4}\b/g);
    if (matches) {
      for (const m of matches) {
        const y = Number(m);
        if (Number.isFinite(y)) years.add(y);
      }
    }
  }
  return Array.from(years);
}

/**
 * Converts a `SimpleDate` into a numeric sort key (`year * 10000 + month * 100 + day`),
 * or `null` when no year can be determined.
 */
export function dateSortKey(d: SimpleDate | undefined): number | null {
  if (!d) return null;
  if (typeof d.year === 'number' && Number.isFinite(d.year)) {
    const month = typeof d.month === 'number' && d.month >= 1 && d.month <= 12 ? d.month : 0;
    const day = typeof d.day === 'number' && d.day >= 1 && d.day <= 31 ? d.day : 0;
    return d.year * 10000 + month * 100 + day;
  }
  if (d.raw) {
    const match = d.raw.match(/\b(\d{3,4})\b/);
    if (match) {
      return Number(match[1]) * 10000;
    }
  }
  return null;
}

/** Extracts first name, last name, and full display name from a `SimpleIndividual`. */
export function extractNameParts(person: SimpleIndividual): {
  firstName: string;
  lastName: string;
  fullName: string;
} {
  const given = person.name.given?.trim() ?? '';
  const surname = person.name.surname?.trim() ?? '';
  const full = person.name.full?.trim() ?? '';

  if (given || surname) {
    return {
      firstName: given,
      lastName: surname,
      fullName: full || [given, surname].filter(Boolean).join(' '),
    };
  }

  if (full) {
    const parts = full.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return {
        firstName: parts.slice(0, -1).join(' '),
        lastName: parts[parts.length - 1]!,
        fullName: full,
      };
    }
    return {
      firstName: full,
      lastName: '',
      fullName: full,
    };
  }

  return {
    firstName: '',
    lastName: '',
    fullName: '',
  };
}
