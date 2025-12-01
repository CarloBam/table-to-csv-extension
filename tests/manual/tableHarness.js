import { tableToArray, convertToCsv } from '../../dist/tableCsv.js';

document.addEventListener('DOMContentLoaded', () => {
  const output = document.getElementById('csv-output');
  document.querySelectorAll('button[data-target]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-target');
      const table = document.getElementById(id);
      if (!table) {
        output.textContent = 'Table not found';
        return;
      }
      const rows = tableToArray(table, { includeHeaders: true, includeSelectedRows: false, ignoreHidden: false });
      const csv = convertToCsv(rows, { exportFormat: 'csv', delimiter: 'comma', quoteAll: false });
      output.textContent = csv || '(no data)';
    });
  });
});
