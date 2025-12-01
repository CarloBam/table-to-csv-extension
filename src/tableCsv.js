export function getCellText(cell) {
  const raw = typeof cell.innerText === 'string' ? cell.innerText : cell.textContent || '';
  return raw.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
}

export function tableToArray(table, options = {}) {
  const {
    includeHeaders = true,
    includeSelectedRows = false,
    ignoreHidden = false,
    selection = getDefaultSelection()
  } = options;

  const rows = [];
  const selectedRows = includeSelectedRows ? getSelectedRows(table, ignoreHidden, selection) : [];

  if (selectedRows.length) {
    selectedRows.forEach((row) => rows.push(extractRow(row, ignoreHidden)));
    return rows;
  }

  const sections = [includeHeaders ? 'thead' : null, 'tbody', includeHeaders ? 'tfoot' : null].filter(Boolean);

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

export function convertToCsv(rows, options = {}) {
  const { exportFormat = 'csv', delimiter = 'comma', customDelimiter = '', quoteAll = false } = options;
  const delim = computeDelimiter(exportFormat, delimiter, customDelimiter);

  return rows
    .map((row) =>
      row
        .map((value) => {
          const str = String(value ?? '');
          const escaped = str.replace(/"/g, '""');
          const needsQuotes = quoteAll || str.includes('"') || str.includes('\n') || str.includes('\r') || str.includes(delim);
          return needsQuotes ? `"${escaped}"` : escaped;
        })
        .join(delim)
    )
    .join('\n');
}

function extractRow(row, ignoreHidden) {
  return Array.from(row.cells)
    .filter((cell) => (ignoreHidden ? !isHiddenElement(cell) : true))
    .map((cell) => getCellText(cell));
}

function getSelectedRows(table, ignoreHidden, selection) {
  if (!selection || selection.rangeCount === 0) return [];
  const rows = new Set();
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

function findAncestorRowInTable(node, table) {
  let current = node instanceof Element ? node : node?.parentElement;
  while (current) {
    if (current.tagName && current.tagName.toLowerCase() === 'tr') {
      const parentTable = current.closest('table');
      if (parentTable === table) return current;
    }
    current = current.parentElement;
  }
  return null;
}

function isHiddenElement(el) {
  if (!el) return false;
  const style = window.getComputedStyle(el);
  if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return true;
  if (!el.offsetParent && style.position !== 'fixed') return true;
  return false;
}

function computeDelimiter(exportFormat, delimiter, customDelimiter) {
  if (exportFormat === 'tsv') return '\t';
  if (delimiter === 'semicolon') return ';';
  if (delimiter === 'tab') return '\t';
  if (delimiter === 'custom' && customDelimiter) return customDelimiter;
  return ',';
}

function getDefaultSelection() {
  return typeof window !== 'undefined' && window.getSelection ? window.getSelection() : null;
}
