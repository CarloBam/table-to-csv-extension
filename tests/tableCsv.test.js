import { tableToArray, convertToCsv } from '../dist/tableCsv.js';

describe('tableToArray', () => {
  test('handles simple table with header and two rows', () => {
    const table = document.createElement('table');
    table.innerHTML = `
      <thead>
        <tr><th>Name</th><th>Role</th></tr>
      </thead>
      <tbody>
        <tr><td>Alice</td><td>Engineer</td></tr>
        <tr><td>Bob</td><td>Designer</td></tr>
      </tbody>
    `;

    const rows = tableToArray(table, { includeHeaders: true });
    expect(rows).toEqual([
      ['Name', 'Role'],
      ['Alice', 'Engineer'],
      ['Bob', 'Designer']
    ]);
  });

  test('preserves empty cells', () => {
    const table = document.createElement('table');
    table.innerHTML = `
      <thead><tr><th>Col1</th><th>Col2</th><th>Col3</th></tr></thead>
      <tbody>
        <tr><td>A</td><td></td><td></td></tr>
        <tr><td></td><td>B</td><td>C</td></tr>
      </tbody>
    `;

    const rows = tableToArray(table, { includeHeaders: true });
    expect(rows).toEqual([
      ['Col1', 'Col2', 'Col3'],
      ['A', '', ''],
      ['', 'B', 'C']
    ]);
  });
});

describe('convertToCsv', () => {
  test('escapes commas, quotes, and newlines', () => {
    const rows = [
      ['a,b', '"quoted"', 'multi\nline'],
      ['plain', 'text', 'ok']
    ];

    const csv = convertToCsv(rows, { delimiter: 'comma', quoteAll: false, exportFormat: 'csv' });
    expect(csv).toBe('"a,b","""quoted""","multi\nline"\nplain,text,ok');
  });

  test('handles empty cells without extra quotes', () => {
    const rows = [
      ['Col1', 'Col2', 'Col3'],
      ['A', '', ''],
      ['', 'B', 'C']
    ];

    const csv = convertToCsv(rows, { delimiter: 'comma', quoteAll: false, exportFormat: 'csv' });
    expect(csv).toBe('Col1,Col2,Col3\nA,,\n,B,C');
  });
});
