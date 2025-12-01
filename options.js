const DEFAULT_SETTINGS = {
  delimiter: 'comma',
  customDelimiter: '',
  filenamePattern: '{pageTitle}_{date}',
  includeHeaders: true
};

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  bindForm();
});

function bindForm() {
  const delimiter = document.getElementById('delimiter');
  const form = document.getElementById('settingsForm');

  delimiter.addEventListener('change', toggleCustom);

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    saveSettings();
  });
}

function toggleCustom() {
  const delimiter = document.getElementById('delimiter').value;
  const custom = document.getElementById('customDelimiter');
  const enable = delimiter === 'custom';
  custom.disabled = !enable;
  if (!enable) {
    custom.value = '';
  }
}

function loadSettings() {
  chrome.storage.sync.get(DEFAULT_SETTINGS, (stored) => {
    const settings = { ...DEFAULT_SETTINGS, ...stored };
    document.getElementById('delimiter').value = settings.delimiter;
    document.getElementById('customDelimiter').value = settings.customDelimiter;
    document.getElementById('filenamePattern').value = settings.filenamePattern;
    document.getElementById('includeHeaders').checked = Boolean(settings.includeHeaders);
    toggleCustom();
  });
}

function saveSettings() {
  const delimiter = document.getElementById('delimiter').value;
  const customDelimiterInput = document.getElementById('customDelimiter').value;
  const filenamePatternRaw = document.getElementById('filenamePattern').value || '';
  const includeHeaders = document.getElementById('includeHeaders').checked;

  const trimmedPattern = filenamePatternRaw.trim() || DEFAULT_SETTINGS.filenamePattern;
  const customDelimiter = delimiter === 'custom' ? customDelimiterInput : '';

  chrome.storage.sync.set(
    {
      delimiter,
      customDelimiter,
      filenamePattern: trimmedPattern,
      includeHeaders
    },
    () => {
      const status = document.getElementById('status');
      status.textContent = 'Saved';
      setTimeout(() => (status.textContent = ''), 1600);
    }
  );
}
