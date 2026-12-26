# SafeStreets: ICT Project

A responsive website about repeated violent robberies in Lahore. Every figure on the website and admin page is read from a database file, not typed into the code.

**Live website:** [SafeStreets](https://safestreets-bscs26086.vercel.app/)

## How the data works
- `data/SafeStreets_Admin_Database.xlsx` is the master database (records, sources, article statistics, KPIs, allowed values).
- `build_database.py` reads the workbook and creates `data/database.json` (used by the website) and `data/admin.json` (used by the admin page).
- `script.js` and `admin.js` load those JSON files and build the dashboard, tables and charts.
- To change data: edit the workbook, run `python build_database.py`, then upload the new JSON files.

## Data rules
- Dawn newspaper figures are shown as newspaper-reported, not verified police data.
- Fictional demo records are labelled DEMO and never combined with real figures.
- No risk map is shown because the sources do not have enough area-level data.

## Pages
- `index.html`: dashboard, cases and demo data
- `admin.html`: admin demo (admin / admin123, police1 / police123, lawman1 / law123). Admin sees everything and can add records and verify them, police can update status, lawman sees real cases read-only.

The admin login is a demonstration and is not secure. A real system needs a server database.

## Run it
Open through Vercel or a local server such as VS Code Live Server. Double-clicking `index.html` cannot load the data files.

## Group members
BSCS-26078, BSCS-26086, BSCS-26092, BSCS-26102
