/**
 * Google Sheets MIS Automation Toolkit
 *
 * Independent starter utilities for Google Sheets.
 * IMPORTANT: Test on a copy of your spreadsheet before using on live data.
 */

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('MIS Toolkit')
    .addItem('Create data quality report', 'createDataQualityReport')
    .addItem('Trim text in selected range', 'trimSelectedRange')
    .addSeparator()
    .addItem('Remove duplicates from active sheet', 'removeDuplicatesByColumns')
    .addToUi();
}

/**
 * Creates a quality summary for the active sheet.
 * The first row is treated as a header and is not included in row checks.
 */
function createDataQualityReport() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const source = ss.getActiveSheet();
  const sourceName = source.getName();

  if (sourceName === 'MIS Data Quality') {
    SpreadsheetApp.getUi().alert('Select a source data sheet first, not the report sheet.');
    return;
  }

  const values = source.getDataRange().getValues();
  if (values.length < 2 || values[0].length === 0) {
    SpreadsheetApp.getUi().alert('The active sheet has no data rows to analyse.');
    return;
  }

  const headers = values[0];
  const rows = values.slice(1);
  const blankCells = rows.reduce((total, row) =>
    total + row.filter(value => value === '' || value === null).length, 0);

  const seen = new Set();
  let duplicateRows = 0;
  rows.forEach(row => {
    const key = JSON.stringify(row);
    if (seen.has(key)) duplicateRows++;
    else seen.add(key);
  });

  let report = ss.getSheetByName('MIS Data Quality');
  if (!report) report = ss.insertSheet('MIS Data Quality');
  report.clearContents();

  const output = [
    ['Metric', 'Value'],
    ['Source sheet', sourceName],
    ['Data rows (excluding header)', rows.length],
    ['Columns', headers.length],
    ['Blank cells in data rows', blankCells],
    ['Duplicate rows (exact full-row match)', duplicateRows],
    ['Report generated', new Date()]
  ];

  report.getRange(1, 1, output.length, 2).setValues(output);
  report.getRange(1, 1, 1, 2).setFontWeight('bold');
  report.getRange(7, 2).setNumberFormat('dd/MM/yyyy HH:mm:ss');
  report.autoResizeColumns(1, 2);
  SpreadsheetApp.getUi().alert('Data quality report created in "MIS Data Quality".');
}

/**
 * Trims leading and trailing spaces from text values in the selected range.
 * Non-text values are not changed.
 */
function trimSelectedRange() {
  const range = SpreadsheetApp.getActiveRange();
  if (!range) {
    SpreadsheetApp.getUi().alert('Select a range first.');
    return;
  }

  const cleaned = range.getValues().map(row => row.map(value =>
    typeof value === 'string' ? value.trim() : value
  ));

  range.setValues(cleaned);
  SpreadsheetApp.getUi().alert('Selected range cleaned.');
}

/**
 * Removes duplicate data rows based on selected 1-based key columns.
 * The first matching row is kept. This action edits the active sheet.
 */
function removeDuplicatesByColumns() {
  const ui = SpreadsheetApp.getUi();
  const sheet = SpreadsheetApp.getActiveSheet();

  if (sheet.getName() === 'MIS Data Quality') {
    ui.alert('Select a source data sheet first, not the report sheet.');
    return;
  }

  const response = ui.prompt(
    'Remove duplicates',
    'Enter key column numbers separated by commas (example: 1,3). A=1, B=2, etc.',
    ui.ButtonSet.OK_CANCEL
  );
  if (response.getSelectedButton() !== ui.Button.OK) return;

  const raw = response.getResponseText().trim();
  const parts = raw ? raw.split(',').map(value => value.trim()) : [];
  const keyColumns = parts.map(Number);

  if (!keyColumns.length ||
      keyColumns.some(value => !Number.isInteger(value) || value < 1) ||
      new Set(keyColumns).size !== keyColumns.length) {
    ui.alert('Enter unique, valid positive column numbers, such as 1,3.');
    return;
  }

  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();

  if (lastRow < 3) {
    ui.alert('There are not enough data rows to contain duplicates.');
    return;
  }
  if (Math.max(...keyColumns) > lastColumn) {
    ui.alert('A selected key column is outside the used range.');
    return;
  }

  const confirm = ui.alert(
    'Confirm duplicate removal',
    'This edits the active sheet, keeps the first matching row, and removes later matches. Have you made a backup?',
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;

  const data = sheet.getRange(2, 1, lastRow - 1, lastColumn).getValues();
  const seen = new Set();
  const rowsToKeep = [];

  data.forEach(row => {
    const key = JSON.stringify(keyColumns.map(column => row[column - 1]));
    if (!seen.has(key)) {
      seen.add(key);
      rowsToKeep.push(row);
    }
  });

  sheet.getRange(2, 1, lastRow - 1, lastColumn).clearContent();
  if (rowsToKeep.length) {
    sheet.getRange(2, 1, rowsToKeep.length, lastColumn).setValues(rowsToKeep);
  }

  ui.alert('Done. Removed ' + (data.length - rowsToKeep.length) + ' duplicate row(s).');
}
