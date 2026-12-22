/**
 * Printable HTML export helper for `person-list-oaks`.
 */

import { escapeHtml, sanitizeSex } from '@oaksjs/plugin/helpers';
import type { PersonListStrings } from './i18n';
import { columnLabel, findFirstNameColumn, formatCellValue, resolveVisibleColumns } from './render';
import type { DisplayList, PersonListOptions } from './types';

/** Generates a standalone printable HTML document for the currently filtered & sorted list. */
export function buildPrintHtml(params: {
  display: DisplayList;
  options: PersonListOptions;
  strings: PersonListStrings;
  locale?: string;
  partial?: boolean;
  treeLabel: string;
  query: string;
}): string {
  const { display, options, strings, locale = 'en', treeLabel, query } = params;
  const cols = resolveVisibleColumns(options.columns);
  const firstNameCol = findFirstNameColumn(cols);
  const heading = treeLabel ? `${treeLabel} — ${strings.title}` : strings.title;
  const subtitle = strings.printSubtitle(display.matched.length, display.totalCount, query.trim());

  const headerCells = cols
    .map((col) => `<th>${escapeHtml(columnLabel(col, strings))}</th>`)
    .join('');
  const bodyRows = display.matched
    .map((row) => {
      const safeSex = escapeHtml(sanitizeSex(row.sex));
      const cls = options.colorBySex ? ` class="sex-${safeSex}"` : '';
      const cells = cols
        .map((col) => `<td>${escapeHtml(formatCellValue(row, col, firstNameCol, strings))}</td>`)
        .join('');
      return `<tr${cls}>${cells}</tr>`;
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="${escapeHtml(locale || 'en')}">
<head>
<meta charset="utf-8">
<title>${escapeHtml(heading)}</title>
<style>
  @page { margin: 12mm; }
  body {
    margin: 0;
    padding: 16px;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    color: #0f172a;
    background: #ffffff;
    font-size: 11px;
  }
  h1 { margin: 0 0 4px 0; font-size: 16px; }
  p { margin: 0 0 12px 0; color: #475569; font-size: 11px; }
  table { width: 100%; border-collapse: collapse; }
  thead { display: table-header-group; }
  tr { break-inside: avoid; }
  th, td {
    padding: 5px 8px;
    text-align: left;
    border-bottom: 1px solid #cbd5e1;
    vertical-align: top;
  }
  th {
    background: #f1f5f9;
    font-weight: 600;
    border-bottom: 2px solid #94a3b8;
  }
  tr.sex-M td:first-child { border-left: 3px solid #3b82f6; }
  tr.sex-F td:first-child { border-left: 3px solid #ec4899; }
  tr.sex-X td:first-child { border-left: 3px solid #8b5cf6; }
  tr.sex-U td:first-child { border-left: 3px solid #94a3b8; }
</style>
</head>
<body>
  <h1>${escapeHtml(heading)}</h1>
  <p>${escapeHtml(subtitle)}</p>
  ${params.partial ? `<p>${escapeHtml(strings.partialNotice)}</p>` : ''}
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;
}
