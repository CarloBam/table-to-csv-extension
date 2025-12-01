const statusEl = document.getElementById('status');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const optionsBtn = document.getElementById('optionsBtn');

copyBtn.addEventListener('click', () => sendAction('copy'));
downloadBtn.addEventListener('click', () => sendAction('download'));
optionsBtn.addEventListener('click', () => chrome.runtime.openOptionsPage());

function sendAction(action) {
  setStatus('Working...');
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs?.[0];
    if (!tab?.id) {
      setStatus('No active tab.');
      return;
    }

    const sendMessage = () =>
      chrome.tabs
        .sendMessage(tab.id, { type: 'table-csv-action', action })
        .then(() => setStatus(''))
        .catch((err) => setStatus(err?.message || 'Unable to process the table.'));

    chrome.tabs
      .sendMessage(tab.id, { type: 'table-csv-ping' })
      .then(sendMessage)
      .catch(() => {
        chrome.scripting.executeScript(
          { target: { tabId: tab.id }, files: ['contentScript.js'] },
          () => sendMessage()
        );
      });
  });
}

function setStatus(msg) {
  statusEl.textContent = msg || '';
}
