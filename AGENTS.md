# ShopLedger contributor guide

## Project structure

- `server.js` creates the Express app, mounts API routers, serves `public/`, and exposes the printable invoice route.
- `routes/` contains HTTP handlers. Keep request parsing, response codes, and API wiring here; put reusable business rules in `lib/`.
- `lib/` contains CommonJS business modules for orders, inventory, pricing, tax, coupons, ledger, reports, dates, invoice rendering, and JSON storage.
- `data/db.json` is the live application database, read and written by `lib/store.js`.
- `public/` contains the browser UI; `docs/architecture.svg` describes the system.
- `config.js` holds the port, shop and tax settings, inventory defaults, and legacy coupon settings.

## Development commands

- Install dependencies with `npm install` when needed.
- Run the app with `npm start` (defaults to `http://localhost:3000`; set `PORT` to override).
- `npm test` runs the built-in Node.js test suite.

## Code conventions

- Follow the existing Node.js CommonJS style and the surrounding code's formatting. The codebase mostly uses `var` and callback functions; avoid broad style-only rewrites.
- Keep domain logic in focused `lib/` modules and route concerns in `routes/`.
- Preserve existing API response shapes and status codes unless the task explicitly changes the API.
- Keep monetary totals, GST calculations, inventory reservations/releases, and khata ledger changes consistent across order creation, cancellation, and reporting flows.
- Reuse existing helpers in `lib/` (especially for dates, pricing, tax, inventory, and ledger) rather than duplicating business rules.

## Data and validation

- Treat `data/db.json` as persistent user data. Do not replace, reset, or reformat it as part of routine development; make changes through the application flow or a deliberate migration.
- Storage is synchronous JSON file I/O in `lib/store.js`. Preserve the expected top-level collections and ID counters when changing the schema.
- Validate untrusted request input in the route/business flow before mutating inventory, orders, customers, or account balances.
- When changing order behavior, check its effects on stock, cancellations, khata balances, audit entries, invoices, and reports.

## Verification

- There is no configured automated test suite. For a change, use focused manual checks or add an appropriate test setup only when the task calls for it.
- At minimum, inspect the affected routes and business modules together to ensure their data shapes and side effects agree.
