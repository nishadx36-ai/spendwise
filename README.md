# SpendWise

A responsive personal finance tracker built with HTML, CSS and vanilla JavaScript.

## Run

Keep the folder structure intact and open `index.html` in a modern browser. For consistent browser storage behavior, you can also serve the folder using a local static web server. No build step is required.

Chart.js is loaded from jsDelivr when available. Without it, chart panels display a scrollable list of values. The app stores data in the current browser under the `spendwise-data` key. Data is not synchronized across browsers or devices.

## Project files

- `index.html` contains the page structure and transaction dialog.
- `css/style.css` contains responsive styles and themes.
- `assets/favicon.svg` is the supplied icon.
- `js/storage.js` owns browser storage, shared formatting and sample data.
- `js/transactions.js` handles transaction entry, history, filters and CSV export.
- `js/dashboard.js` calculates summaries, budgets and analytics.
- `js/charts.js` renders charts and fallback values.
- `js/app.js` connects navigation, controls and application state.
- `tests/finance.test.cjs` contains Node.js unit and file-reference tests.

## Behavior

The month picker controls the overview, budgets and analytics. Transaction history spans all months and has separate date filters. CSV export includes the currently filtered history. Budgets are saved per month. Existing general budgets remain the default for months without a saved override. A zero or blank budget means no limit.

Sample transactions can be removed independently. Clearing finance data permanently removes transactions and budgets from this browser. CSV import is not included.

## Tests

With Node.js installed, run `node --test tests/finance.test.cjs` from this folder.
