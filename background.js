const MENU_COPY = 'copy-table-csv';
const MENU_DOWNLOAD = 'download-table-csv';

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_COPY,
      title: 'Copy table as CSV',
      contexts: ['all'],
      documentUrlPatterns: ['<all_urls>']
    });
    chrome.contextMenus.create({
      id: MENU_DOWNLOAD,
      title: 'Download table as CSV',
      contexts: ['all'],
      documentUrlPatterns: ['<all_urls>']
    });
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab?.id) return;
  if (info.menuItemId !== MENU_COPY && info.menuItemId !== MENU_DOWNLOAD) return;

  const action = info.menuItemId === MENU_COPY ? 'copy' : 'download';
  sendActionToTab(tab.id, info.frameId, action);
});

chrome.commands.onCommand.addListener((command) => {
  if (command !== MENU_COPY && command !== MENU_DOWNLOAD) return;
  const action = command === MENU_COPY ? 'copy' : 'download';
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tab = tabs?.[0];
    if (!tab?.id) return;
    sendActionToTab(tab.id, undefined, action);
  });
});

function sendActionToTab(tabId, frameId, action) {
  const sendActionMessage = () =>
    chrome.tabs
      .sendMessage(tabId, { type: 'table-csv-action', action }, { frameId })
      .catch((err) => console.warn('Copy HTML Table to CSV: unable to run action', err));

  chrome.tabs
    .sendMessage(tabId, { type: 'table-csv-ping' }, { frameId })
    .then(sendActionMessage)
    .catch(() => {
      chrome.scripting.executeScript(
        {
          target: { tabId, frameId },
          files: ['contentScript.js']
        },
        () => sendActionMessage()
      );
    });
}
