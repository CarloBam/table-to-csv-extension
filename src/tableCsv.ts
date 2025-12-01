export type TableToArrayOptions = {
  includeHeaders?: boolean;
  includeSelectedRows?: boolean;
  ignoreHidden?: boolean;
  selection?: Selection | null;
};

export type ConvertToCsvOptions = {
  exportFormat?: 'csv' | 'tsv';
  delimiter?: 'comma' | 'semicolon' | 'tab' | 'custom';
  customDelimiter?: string;
  quoteAll?: boolean;
};

export function getCellText(cell: Element): string {
  const raw = typeof (cell as HTMLElement).innerText === 'string' ? (cell as HTMLElement).innerText : cell.textContent || '';
  return raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
}

export function tableToArray(table: HTMLTableElement, options: TableToArrayOptions = {}): string[][] {
  const {
    includeHeaders = true,
    includeSelectedRows = false,
    ignoreHidden = false,
    selection = getDefaultSelection()
  } = options;

  const rows: string[][] = [];
  const selectedRows = includeSelectedRows ? getSelectedRows(table, ignoreHidden, selection) : [];

  if (selectedRows.length) {
    selectedRows.forEach((row) => rows.push(extractRow(row, ignoreHidden)));
    return rows;
  }

  const sections: Array<'thead' | 'tbody' | 'tfoot'> = [
    includeHeaders ? 'thead' : null,
    'tbody',
    includeHeaders ? 'tfoot' : null
  ].filter(Boolean) as Array<'thead' | 'tbody' | 'tfoot'>;

  let hasSectionRows = false;
  sections.forEach((sectionName) => {
    const section = table[sectionName];
    if (section) {
      Array.from(section.rows).forEach((row) => {
        if (ignoreHidden && isHiddenElement(row)) return;
        rows.push(extractRow(row, ignoreHidden));
      });
      hasSectionRows = true;
    }
  });

  if (!hasSectionRows) {
    Array.from(table.rows).forEach((row) => {
      if (ignoreHidden && isHiddenElement(row)) return;
      rows.push(extractRow(row, ignoreHidden));
    });
  }

  return rows;
}

export function convertToCsv(rows: string[][], options: ConvertToCsvOptions = {}): string {
  const { exportFormat = 'csv', delimiter = 'comma', customDelimiter = '', quoteAll = false } = options;
  const delim = computeDelimiter(exportFormat, delimiter, customDelimiter);

  return rows
    .map((row) =>
      row
        .map((value) => {
          const str = String(value ?? '');
          const escaped = str.replace(/"/g, '""');
          const needsQuotes =
            quoteAll || str.includes('"') || str.includes('\n') || str.includes('\r') || str.includes(delim);
          return needsQuotes ? `"${escaped}"` : escaped;
        })
        .join(delim)
    )
    .join('\n');
}

function extractRow(row: HTMLTableRowElement, ignoreHidden: boolean): string[] {
  return Array.from(row.cells)
    .filter((cell) => (ignoreHidden ? !isHiddenElement(cell) : true))
    .map((cell) => getCellText(cell));
}

function getSelectedRows(table: HTMLTableElement, ignoreHidden: boolean, selection: Selection | null): HTMLTableRowElement[] {
  if (!selection || selection.rangeCount === 0) return [];
  const rows = new Set<HTMLTableRowElement>();
  for (let i = 0; i < selection.rangeCount; i += 1) {
    const range = selection.getRangeAt(i);
    const candidates = [range.startContainer, range.endContainer, range.commonAncestorContainer];
    candidates.forEach((node) => {
      const row = findAncestorRowInTable(node, table);
      if (row && (!ignoreHidden || !isHiddenElement(row))) rows.add(row);
    });
  }
  return Array.from(rows);
}

function findAncestorRowInTable(node: Node | null, table: HTMLTableElement): HTMLTableRowElement | null {
  let current: Element | null = node instanceof Element ? node : (node as Node | null)?.parentElement ?? null;
  while (current) {
    if (current.tagName && current.tagName.toLowerCase() === 'tr') {
      const parentTable = current.closest('table');
      if (parentTable === table) return current as HTMLTableRowElement;
    }
    current = current.parentElement;
  }
  return null;
}

function isHiddenElement(el: Element): boolean {
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return true;
  if (!el.getClientRects().length && style.position !== 'fixed') return true;
  return false;
}

function computeDelimiter(exportFormat: 'csv' | 'tsv', delimiter: string, customDelimiter?: string): string {
  if (exportFormat === 'tsv') return '\t';
  if (delimiter === 'semicolon') return ';';
  if (delimiter === 'tab') return '\t';
  if (delimiter === 'custom' && customDelimiter) return customDelimiter;
  return ',';
}

function getDefaultSelection(): Selection | null {
  return typeof window !== 'undefined' && typeof window.getSelection === 'function' ? window.getSelection() : null;
}
