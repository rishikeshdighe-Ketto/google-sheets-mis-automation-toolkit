# Google Sheets MIS Automation Toolkit

A beginner-friendly collection of Google Apps Script utilities for cleaning, checking, and preparing operational and MIS data in Google Sheets.

> **Project status:** Early starter release. Review the code and test every action on a copy of your spreadsheet before using it on important data.

## Features

- Create a basic data-quality report with row count, column count, blank-cell count, and exact full-row duplicate count.
- Trim leading and trailing spaces from text in a selected range.
- Remove duplicate rows using one or more selected key columns.
- Keep the first matching row when removing duplicates.

## Repository structure

```text
google-sheets-mis-automation-toolkit/
├── src/
│   └── Code.gs
├── examples/
│   └── sample-data.csv
├── LICENSE
├── CONTRIBUTING.md
├── CODE_OF_CONDUCT.md
└── .gitignore
```

## Install in Google Sheets

1. Make a **copy** of the spreadsheet you want to test.
2. Open the copy and select **Extensions → Apps Script**.
3. Open `src/Code.gs` in this repository and copy its complete contents.
4. Paste the code into the Apps Script editor, replacing the starter code.
5. Save the Apps Script project and reload the spreadsheet.
6. A menu named **MIS Toolkit** should appear.

## Available actions

### Create data quality report
Select the sheet you want to check, then choose **MIS Toolkit → Create data quality report**. The script creates or refreshes a sheet named `MIS Data Quality` containing:
- Source sheet name
- Data rows, excluding the header row
- Number of columns
- Blank cells in the data rows
- Exact duplicate rows, where every cell in a row matches another row

### Trim text in selected range
Select the cells to clean, then choose **MIS Toolkit → Trim text in selected range**. Leading and trailing spaces are removed from text values. Non-text values are left unchanged.

### Remove duplicates from active sheet
Choose **MIS Toolkit → Remove duplicates from active sheet** and enter key column numbers separated by commas. For example, `1,3` uses columns A and C as the duplicate key.

The script keeps the **first** row for each key combination and edits the active sheet. Make a backup first. Blank key values are treated as values too, so review your key columns before running the action.

## Testing

Use the synthetic file in `examples/sample-data.csv` or create your own dummy spreadsheet. Confirm the results before using the scripts on real workbooks. See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution and testing expectations.

## Privacy and safety

- Never commit passwords, API keys, access tokens, or credentials.
- Do not publish private company spreadsheets, dashboard exports, customer or donor details, employee records, phone numbers, or internal business logic.
- Use synthetic sample data only.
- Review the permissions requested by Apps Script before authorizing it.
- This project is an independent community project and is not affiliated with Google or Anthropic.

## Contributing

Contributions are welcome. Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening an issue or pull request.

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
