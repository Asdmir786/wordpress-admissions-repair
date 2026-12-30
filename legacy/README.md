# FMCU WordPress source

The legacy academic site runs the FMCU classic theme and the FMCU Admissions must-use plugin on WordPress 7.2. Its fixed loopback URL is http://127.0.0.1:4631. The After link opens the same page on port 4630. Only the fictional campus materials in `../shared` and the included practice PDF are used.

## Running the local site

Use Node 22 and PHP 8.4 with SQLite3 and PDO SQLite available as extensions. This workspace reuses only WordPress core files and the SQLite integration package from the sibling Foldform installation. For a standalone checkout set `WP_CORE_DIR` to an extracted WordPress 7.2 directory and `WP_SQLITE_DIR` to an extracted copy of the WordPress SQLite Database Integration plugin (3.2.1). No site configuration or database is copied. Supply `PHP_BINARY` if PHP is outside PATH.

Run these commands from the legacy directory.

- `node start.mjs` installs the isolated instance under `.runtime`, updates the source records, writes `../shared/export.json` and serves the site.
- `node start.mjs seed` does the same installation and export without starting the server. Re-seeding replaces the academic content of the WordPress fixture pages with the source fixture.
- `node start.mjs serve` refreshes the local theme and plugin and serves an existing seeded instance without exporting or reseeding.
- `node start.mjs export` reads the seeded WordPress database and regenerates the JSON export. Rerun the Laravel import separately after changing the export.
- `node verify.cjs` uses Playwright with Chrome. Install `@playwright/test` or use the sibling Foldform installation. The server must already be running.

The tested instance uses SQLite. An optional MariaDB connection uses the PHP mysqli extension and the variables `FMCU_DB_HOST`, `FMCU_DB_NAME`, `FMCU_DB_USER` and `FMCU_DB_PASSWORD`. Use a dedicated empty database. The installer creates tables and updates records. The MariaDB path has not been exercised.

## What the failure proves

At `/apply`, select an applicant and programme and choose **Test an interruption**. The browser divides the supplied PDF into four segments. The plugin accepts only these exact synthetic bytes. The first two are persisted temporarily. The third deliberately cancels the upload with HTTP 409 and deletes its draft. The legacy form clears and cannot resume. Submitting again from the beginning reassembles the document, checks it and places a new reference in the visitor's admissions register. The synthetic receipt lasts one day and only the most recent successful submission is displayed. There is no outbound mail, sign-up, tuition payment or real document collection.

The canonical export includes 52 published WordPress pages, 12 seeded application posts and two staff records. It excludes all visitor attempts, transient receipts and WordPress credentials. Staff records describe roles without containing login credentials. The practice assessment uses a single shared PDF and document filename references. Runtime files, passwords generated during installation and review captures are excluded from source control. This loopback development server is not intended for public deployment.


