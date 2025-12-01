# Copy HTML Table to CSV

## Chrome Web Store copy
**Export any web table to clean CSV in one click. No accounts. No tracking. Just right click and go.**
- Works on almost any HTML table
- One click copy or download
- Configurable delimiter and filename pattern
- Privacy first: everything stays in your browser

Right-click any HTML table or use the toolbar shortcut to instantly copy or download it as CSV/TSV. Everything runs locally in your browser - no servers, no tracking.

![Demo (replace with your GIF or screenshot)](docs/demo.gif)

## Screenshots
- User right-clicks a visible HTML table on a sample site (e.g., a pricing or stats table) and selects **Copy table as CSV** in the context menu.
- Pasted CSV opened in Google Sheets or Excel showing clean, properly separated columns and headers aligned.
- Options page open with delimiter dropdown, filename pattern input, and the "Include headers/footer rows" toggle visible.
- Popup or toast message confirming success after a copy/download action, positioned near the toolbar icon or page corner.

## Features
- Context menu, toolbar popup, and keyboard shortcuts for copy/download
- CSV or TSV output with comma/semicolon/tab/custom separators
- Handles quotes, commas, and newlines with proper escaping
- Excel-friendly option (UTF-8 BOM), filename patterns with placeholders
- Scope controls: include headers/footers, only selected rows, ignore hidden rows/cols
- Configurable toast feedback; remembers preferences via `chrome.storage.sync`

## Installation
1. `npm install`
2. `npm run build`
3. In Chrome, open `chrome://extensions/` and enable **Developer mode**.
4. Click **Load unpacked** and select the `Chrome/` folder.

## Usage
- Right-click inside a table - choose **Copy table as CSV** or **Download table as CSV**.
- Or click the toolbar icon to copy/download the last table you interacted with.
- Keyboard shortcuts (configurable at `chrome://extensions/shortcuts`): copy (`Ctrl/Cmd+Shift+C`), download (`Ctrl/Cmd+Shift+D`).
- Configure delimiter/format, filename pattern, Excel BOM, and toast visibility in the Options page.

## Privacy
- All processing stays in your browser; nothing leaves the page.
- The extension never sends table data to any server and makes no network requests.
- No analytics or tracking are collected.
- The only data stored is your preferences in `chrome.storage.sync` (delimiter, filenames, toast settings, etc.) to remember how you like exports to work.

## Development
- Build: `npm run build`
- Tests: `npm test` (runs TypeScript build then Jest)
- Lint/format check: `npm run lint`

## Social proof and feedback
- If this extension helps you, please star the repo on GitHub to support it.
- Found a bug or want a feature? Open an issue with steps to reproduce or a short description of the request.
- Planning a larger change? Start with an issue to discuss direction; after agreement, serious contributors are welcome to open pull requests.

## Roadmap ideas
- Optional toast customization (positions/styles)
- Additional export presets (e.g., pipe-delimited)
- Per-site settings profiles

## Backlog
- Markdown export for tables
- Preview modal before copying or downloading
- Excel-specific formatting options (column widths, number formats)





