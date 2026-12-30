# FMCU · WordPress admissions repair

An interrupted upload on the original WordPress site erases the first two parts of a transcript. The Laravel version keeps them, resumes from the third part and carries the application through to the admissions office.

[Explore the university](https://fmcu-campus.vercel.app/) · [Before](https://fmcu-campus.vercel.app/before/apply) · [After](https://fmcu-campus.vercel.app/apply) · [Migration report](https://fmcu-campus.vercel.app/migration)

![Students crossing the quadrangle at the start of the day](shared/media/day-arrival.webp)

Forman Muslim College University is a fictional portfolio project. Its images are generated and all applicant details and documents are synthetic. There is no affiliation with a real institution. Only the supplied practice document and preset names are accepted.

The public site uses Vercel for the frontend and a same-origin gateway to the PHP applications. WordPress uses SQLite and the modern application uses PostgreSQL 17. The admissions desk is a per-visitor simulation. The local development servers below should remain on loopback.

## Review

- [WordPress](http://127.0.0.1:4631/) runs the original academic site. Its admissions plugin deliberately discards the first two parts when a four-part upload is interrupted.
- [Laravel](http://127.0.0.1:4630/) serves the redesigned campus, public English and Urdu content and the admissions workflow. The application, admissions office and migration report use English.
- [Compare records](http://127.0.0.1:4630/migration) to see the original pages, synthetic applications and staff records. Before and After keep the equivalent path where available. Post-import visitor activity stays separate.
- [Before application](http://127.0.0.1:4631/apply/) → Test an interruption → observe that progress resets.
- [After application](http://127.0.0.1:4630/apply) → choose a programme → Continue to transcript → Test an interruption → reload → Resume upload → Review application → confirm and submit.
- Open the receipt in the [admissions office](http://127.0.0.1:4630/staff) in the same browser session, check the reference, review the PDF and save a decision. Go back to the application to check the status.

## Restart the existing Windows preview

Run commands from this directory. Keep each server running in a separate terminal.

1. For the installed WordPress instance run `node legacy/start.mjs serve`. See [legacy setup](legacy/README.md) for core and SQLite integration requirements and export instructions.
2. Use `bun install --frozen-lockfile` if dependencies are missing. Run `bun run check` and `bun run build` for the client.
3. Run `pwsh -File modern/scripts/start.ps1` to start the local PostgreSQL 17 instance on port 54631, apply migrations, import the WordPress export and serve Laravel. This assumes the existing local PHP 8.4, Composer, database binaries and private environment are configured.

## Delivery decisions

- Two working systems let visitors reproduce data loss and recovery at the server. A visual switch alone would only demonstrate the redesign. The interrupted upload is a designed plugin fault, not a WordPress limitation.
- A repeatable export and import preserves 52 pages, 12 applications and two staff records. No ongoing cross-site sync. Old record filenames are metadata. The interactive application uses a supplied practice PDF.
- The staff sidebar filters by status. Search and a single application drawer handle document review and decisions. The preview isolates per-visitor changes instead of operating as a shared CRM.
- Transcript parts use private server storage. No external storage account, real documents, payments or production staff authentication are connected. The example has no automatic expiry for completed Laravel records and is unsuitable for collecting actual applications.
- Navigation, programme discovery and admissions take priority over motion. The home page uses campus scenes, a dated timeline and an interactive map. The comparison switch stays separate from the admissions form.

## Checks

- `bunx playwright test` checks the interrupted upload on both systems, draft reload, status round trip, search, programme links, language switching and responsive layout from 320 to 1440 pixels.
- From `modern`, `php -d extension=pdo_sqlite vendor/bin/phpunit` checks server behaviour on an isolated test database. The browser workflow uses the local PostgreSQL preview.
- `node tools/compare.mjs` measures three fresh Chrome contexts per site at 390 × 844. Results are written to `.review/measurements.json`. The first local comparison observed median largest contentful paint of 420 ms on WordPress and 892 ms on Laravel. This is a local rendering measurement only. Different homepages, runtime caches and the absence of network throttling make it unsuitable for general speed or capacity claims.

