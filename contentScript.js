(() => {
  const DEFAULT_SETTINGS = {
    delimiter: 'comma', // comma | semicolon | tab | custom
    customDelimiter: '',
    exportFormat: 'csv', // csv | tsv
    addBOMForExcel: false,
    includeHeaders: true,
    includeSelectedRows: false,
    ignoreHidden: false,
    quoteAll: false,
    filenamePattern: '{pageTitle}_{date}',
    rememberLastFilename: false,
    lastFilename: '',
    toastEnabled: true,
    toastDurationMs: 1800
  };

  // Lazy-load shared CSV helpers so we can reuse them in tests and keep this file lean.
  const csvModulePromise = import(chrome.runtime.getURL('dist/tableCsv.js'));

  let lastContextElement = null;

  document.addEventListener(
    'contextmenu',
    (event) => {
      const path = event.composedPath?.();
      const target = Array.isArray(path) && path.length ? path[0] : event.target;
      lastContextElement = target instanceof Element ? target : null;
    },
    true
  );

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === 'table-csv-ping') {
      sendResponse(true);
      return;
    }
    if (message?.type !== 'table-csv-action') return;

    (async () => {
      const { tableToArray, convertToCsv } = await csvModulePromise;
      const settings = await getSettings();
      const table = pickTable();

      if (!table) {
        showFeedback('No table found. Right click inside a table first.', { isError: true, settings });
        return;
      }

      if (settings.toastEnabled) {
        showFeedback('Working...', { showSpinner: true, autoHideMs: 0, settings });
      }

      const rows = tableToArray(table, {
        includeHeaders: settings.includeHeaders,
        includeSelectedRows: settings.includeSelectedRows,
        ignoreHidden: settings.ignoreHidden
      });

      if (!rows.length) {
        showFeedback('No data found in the table.', { isError: true, settings });
        return;
      }

      const csv = convertToCsv(rows, {
        exportFormat: settings.exportFormat,
        delimiter: settings.delimiter,
        customDelimiter: settings.customDelimiter,
        quoteAll: settings.quoteAll
      });

      if (!csv) {
        showFeedback('No data found in the table.', { isError: true, settings });
        return;
      }

      if (message.action === 'copy') {
        copyCSVToClipboard(csv)
          .then(() => showFeedback('Table copied as CSV', { settings }))
          .catch(() => showFeedback('Could not copy the table to the clipboard.', { isError: true, settings }));
      } else if (message.action === 'download') {
        const filename = resolveFilename(settings);
        downloadCSV(csv, filename, settings);
        if (settings.rememberLastFilename) {
          chrome.storage.sync.set({ lastFilename: filename });
        }
        showFeedback('Download started for table CSV', { settings });
      }
    })();
  });

  function pickTable() {
    if (lastContextElement) {
      const tableFromContext = findClosestTable(lastContextElement);
      if (tableFromContext) return tableFromContext;
    }
    return findFirstTable();
  }

  function getSettings() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => resolve({ ...DEFAULT_SETTINGS, ...stored }));
    });
  }

  function findClosestTable(el) {
    let current = el;
    while (current) {
      if (current.tagName && current.tagName.toLowerCase() === 'table') {
        return current;
      }
      current = current.parentElement;
    }
    return null;
  }

  function findFirstTable() {
    const fromShadow = findInShadow(document);
    if (fromShadow) return fromShadow;
    return document.querySelector('table');
  }

  function findInShadow(root) {
    const treeWalker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
    let node = treeWalker.currentNode;
    while (node) {
      if (node.tagName && node.tagName.toLowerCase() === 'table') return node;
      if (node.shadowRoot) {
        const found = findInShadow(node.shadowRoot);
        if (found) return found;
      }
      node = treeWalker.nextNode();
    }
    return null;
  }

  async function copyCSVToClipboard(csvString) {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(csvString);
      return;
    }

    return new Promise((resolve, reject) => {
      const textarea = document.createElement('textarea');
      textarea.value = csvString;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      document.body.appendChild(textarea);
      textarea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textarea);
      successful ? resolve() : reject(new Error('execCommand copy failed'));
    });
  }

  function downloadCSV(csvString, filename, settings) {
    const prefix = settings.addBOMForExcel ? '\ufeff' : '';
    const mime = settings.exportFormat === 'tsv' ? 'text/tab-separated-values' : 'text/csv';
    const blob = new Blob([prefix + csvString], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  function resolveFilename(settings) {
    const ext = settings.exportFormat === 'tsv' ? '.tsv' : '.csv';
    const pattern = (settings.filenamePattern || '').trim() || DEFAULT_SETTINGS.filenamePattern;

    if (settings.rememberLastFilename && settings.lastFilename) {
      return ensureExtension(settings.lastFilename, ext);
    }

    const now = new Date();
    const date = now.toISOString().slice(0, 10);
    const time = now.toTimeString().slice(0, 8).replace(/:/g, '');
    const pageTitle = (document.title || 'table').replace(/[\/:*?"<>|]+/g, '_').trim() || 'table';

    const replaced = pattern
      .replace(/{pageTitle}/g, pageTitle)
      .replace(/{date}/g, date)
      .replace(/{time}/g, time);

    return ensureExtension(replaced, ext);
  }

  function ensureExtension(name, ext) {
    const trimmed = (name || '').trim() || `table_export${ext}`;
    return trimmed.toLowerCase().endsWith(ext) ? trimmed : `${trimmed}${ext}`;
  }

  function showFeedback(message, options = {}) {
    const { isError = false, showSpinner = false, autoHideMs, settings } = options;
    const duration = typeof autoHideMs === 'number'
      ? autoHideMs
      : (settings?.toastDurationMs ?? DEFAULT_SETTINGS.toastDurationMs);
    if (settings && settings.toastEnabled === false) {
      console.info('Copy HTML Table to CSV:', message);
      return;
    }
    try {
      const existing = document.getElementById('copy-table-csv-toast');
      if (existing) existing.remove();

      const colors = getToastColors(isError);
      if (showSpinner) ensureSpinnerStyles();

      const toast = document.createElement('div');
      toast.id = 'copy-table-csv-toast';
      toast.textContent = message;
      toast.setAttribute('role', 'status');
      toast.setAttribute('aria-live', 'polite');
      toast.style.position = 'fixed';
      toast.style.bottom = '18px';
      toast.style.right = '18px';
      toast.style.padding = '12px 14px';
      toast.style.display = 'inline-flex';
      toast.style.alignItems = 'center';
      toast.style.gap = '10px';
      toast.style.background = colors.bg;
      toast.style.color = colors.text;
      toast.style.fontSize = '13px';
      toast.style.lineHeight = '1.4';
      toast.style.borderRadius = '14px';
      toast.style.zIndex = '2147483647';
      toast.style.boxShadow = colors.shadow;
      toast.style.border = `1px solid ${colors.border}`;
      toast.style.backdropFilter = 'blur(6px)';
      toast.style.transition = 'transform 120ms ease, opacity 120ms ease';
      toast.style.transform = 'translateY(6px)';
      toast.style.opacity = '0';

      const icon = document.createElement('div');
      icon.style.width = '18px';
      icon.style.height = '18px';
      icon.style.borderRadius = '50%';
      icon.style.background = colors.iconBg;
      icon.style.display = 'grid';
      icon.style.placeItems = 'center';
      icon.style.color = colors.iconFg;
      icon.style.fontSize = '12px';
      icon.textContent = isError ? '!' : '✓';
      toast.prepend(icon);

      if (showSpinner) {
        const spinner = document.createElement('div');
        spinner.style.width = '14px';
        spinner.style.height = '14px';
        spinner.style.borderRadius = '50%';
        spinner.style.border = `2px solid ${colors.spinnerTrack}`;
        spinner.style.borderTopColor = colors.spinnerHead;
        spinner.style.animation = 'copy-table-csv-spin 0.8s linear infinite';
        toast.prepend(spinner);
      }

      document.body.appendChild(toast);
      requestAnimationFrame(() => {
        toast.style.transform = 'translateY(0)';
        toast.style.opacity = '1';
      });
      if (duration > 0) {
        setTimeout(() => toast.remove(), duration);
      }
    } catch (err) {
      console.info('Copy HTML Table to CSV:', message);
    }
  }

  function getToastColors(isError) {
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (isError) {
      return prefersDark
        ? {
            bg: 'rgba(52, 19, 16, 0.92)',
            text: '#ffeceb',
            border: '#d93025',
            shadow: '0 10px 30px rgba(0,0,0,0.45)',
            iconBg: '#f28b82',
            iconFg: '#3b0f0c',
            spinnerHead: '#f28b82',
            spinnerTrack: '#3b0f0c'
          }
        : {
            bg: 'rgba(252, 232, 230, 0.92)',
            text: '#5f1b16',
            border: '#d93025',
            shadow: '0 10px 24px rgba(15, 23, 42, 0.22)',
            iconBg: '#d93025',
            iconFg: '#fff7f7',
            spinnerHead: '#d93025',
            spinnerTrack: '#fce8e6'
          };
    }
    return prefersDark
      ? {
          bg: 'rgba(16, 34, 26, 0.9)',
          text: '#e6f4ea',
          border: '#1e8e3e',
          shadow: '0 10px 30px rgba(0,0,0,0.45)',
          iconBg: '#1e8e3e',
          iconFg: '#0b2314',
          spinnerHead: '#81c995',
          spinnerTrack: '#0b2314'
        }
      : {
          bg: 'rgba(230, 244, 234, 0.9)',
          text: '#0b331a',
          border: '#1e8e3e',
          shadow: '0 10px 24px rgba(15, 23, 42, 0.18)',
          iconBg: '#1e8e3e',
          iconFg: '#e6f4ea',
          spinnerHead: '#1e8e3e',
          spinnerTrack: '#e6f4ea'
        };
  }

  function ensureSpinnerStyles() {
    if (document.getElementById('copy-table-csv-spinner-style')) return;
    const style = document.createElement('style');
    style.id = 'copy-table-csv-spinner-style';
    style.textContent = '@keyframes copy-table-csv-spin{0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}';
    (document.head || document.documentElement || document.body).appendChild(style);
  }
})();
